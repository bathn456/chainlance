// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title FreelanceEscrow
 * @notice AI + Blockchain tabanlı freelance escrow sistemi.
 *         İşveren işi açıp ödemeyi kilitler, AI Oracle skoru verir,
 *         müşteri onaylarsa ödeme serbest kalır.
 *
 * Kurallar:
 *   - AI skoru >= 75 → 5 revize hakkı, para kilitli kalır
 *   - AI skoru < 75  → otomatik red, freelancer revize yapar
 *   - 30 gün kimse almadıysa → ilan kapanır, para iade
 *   - 72 saat müşteri itiraz etmezse + AI skoru >= 75 → otomatik ödeme
 */
contract FreelanceEscrow {
    // ─── Enums ────────────────────────────────────────────
    enum JobStatus {
        Open,           // 0 - İş açık, freelancer bekleniyor
        InProgress,     // 1 - Freelancer aldı, çalışıyor
        Delivered,      // 2 - Freelancer teslim etti
        AIScored,       // 3 - AI skor verdi
        Approved,       // 4 - Müşteri onayladı
        Disputed,       // 5 - Anlaşmazlık modu
        Completed,      // 6 - Ödeme yapıldı, iş bitti
        Cancelled,      // 7 - İptal / zaman aşımı
        InRevision      // 8 - Revizyon sürecinde
    }

    // ─── Structs ──────────────────────────────────────────
    struct Job {
        uint256 id;
        address payable client;
        address payable freelancer;
        uint256 amount;
        string briefHash;          // IPFS hash - iş tanımı
        string deliveryHash;       // IPFS hash - teslim edilen iş
        string aiReportHash;       // IPFS hash - AI raporu
        uint8 aiScore;             // 0-100 arası AI skoru
        uint8 revisionsLeft;       // Kalan revize hakkı (max 5)
        uint8 totalRevisions;      // Toplam yapılan revize
        JobStatus status;
        uint256 createdAt;
        uint256 deliveredAt;
        uint256 aiScoredAt;
        uint256 deadline;          // 30 gün sonrası
        string category;           // İş kategorisi
    }

    // ─── State ────────────────────────────────────────────
    uint256 public jobCounter;
    address public oracle;         // AI Oracle adresi
    address public admin;          // Dispute resolver

    uint256 public constant EXPIRY_DURATION = 30 days;
    uint256 public constant AUTO_RELEASE_DELAY = 72 hours;
    uint8 public constant MIN_SCORE_FOR_REVISION = 75;
    uint8 public constant MAX_REVISIONS = 5;

    mapping(uint256 => Job) public jobs;

    // ─── Events ───────────────────────────────────────────
    event JobCreated(
        uint256 indexed jobId,
        address indexed client,
        uint256 amount,
        string briefHash,
        string category
    );

    event FreelancerAssigned(
        uint256 indexed jobId,
        address indexed freelancer
    );

    event WorkDelivered(
        uint256 indexed jobId,
        address indexed freelancer,
        string deliveryHash
    );

    event AIScoreSubmitted(
        uint256 indexed jobId,
        uint8 score,
        string reportHash
    );

    event JobApproved(
        uint256 indexed jobId,
        uint256 amount
    );

    event RevisionRequested(
        uint256 indexed jobId,
        uint8 revisionsLeft,
        string reason
    );

    event DisputeOpened(
        uint256 indexed jobId,
        address indexed openedBy
    );

    event DisputeResolved(
        uint256 indexed jobId,
        uint256 freelancerAmount,
        uint256 clientRefund
    );

    event JobCancelled(
        uint256 indexed jobId,
        uint256 refundAmount
    );

    event AutoReleased(
        uint256 indexed jobId,
        uint256 amount
    );

    // ─── Modifiers ────────────────────────────────────────
    modifier onlyOracle() {
        require(msg.sender == oracle, "Only oracle can call");
        _;
    }

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can call");
        _;
    }

    modifier onlyClient(uint256 _jobId) {
        require(msg.sender == jobs[_jobId].client, "Only client can call");
        _;
    }

    modifier onlyFreelancer(uint256 _jobId) {
        require(msg.sender == jobs[_jobId].freelancer, "Only freelancer can call");
        _;
    }

    modifier jobExists(uint256 _jobId) {
        require(_jobId > 0 && _jobId <= jobCounter, "Job does not exist");
        _;
    }

    // ─── Constructor ──────────────────────────────────────
    constructor(address _oracle) {
        oracle = _oracle;
        admin = msg.sender;
    }

    // ─── Core Functions ───────────────────────────────────

    /**
     * @notice İşveren yeni iş oluşturur ve ödemeyi kilitler.
     * @param _briefHash IPFS hash - iş tanımı/brief
     * @param _category İş kategorisi (web, design, code vb.)
     */
    function createJob(
        string calldata _briefHash,
        string calldata _category
    ) external payable {
        require(msg.value > 0, "Must send ETH as payment");
        require(bytes(_briefHash).length > 0, "Brief hash required");

        jobCounter++;

        Job storage job = jobs[jobCounter];
        job.id = jobCounter;
        job.client = payable(msg.sender);
        job.amount = msg.value;
        job.briefHash = _briefHash;
        job.category = _category;
        job.status = JobStatus.Open;
        job.createdAt = block.timestamp;
        job.deadline = block.timestamp + EXPIRY_DURATION;
        job.revisionsLeft = MAX_REVISIONS;

        emit JobCreated(jobCounter, msg.sender, msg.value, _briefHash, _category);
    }

    /**
     * @notice Freelancer işi üstlenir.
     * @param _jobId İş ID'si
     */
    function acceptJob(uint256 _jobId) external jobExists(_jobId) {
        Job storage job = jobs[_jobId];
        require(job.status == JobStatus.Open, "Job not open");
        require(block.timestamp < job.deadline, "Job expired");
        require(msg.sender != job.client, "Client cannot be freelancer");

        job.freelancer = payable(msg.sender);
        job.status = JobStatus.InProgress;

        emit FreelancerAssigned(_jobId, msg.sender);
    }

    /**
     * @notice Freelancer işi teslim eder. Bu işlem geri alınamaz.
     * @param _jobId İş ID'si
     * @param _deliveryHash IPFS hash - teslim edilen iş
     */
    function deliverWork(
        uint256 _jobId,
        string calldata _deliveryHash
    ) external jobExists(_jobId) onlyFreelancer(_jobId) {
        Job storage job = jobs[_jobId];
        require(
            job.status == JobStatus.InProgress || job.status == JobStatus.InRevision,
            "Cannot deliver in current status"
        );
        require(bytes(_deliveryHash).length > 0, "Delivery hash required");

        job.deliveryHash = _deliveryHash;
        job.status = JobStatus.Delivered;
        job.deliveredAt = block.timestamp;

        emit WorkDelivered(_jobId, msg.sender, _deliveryHash);
    }

    /**
     * @notice AI Oracle skor ve rapor gönderir.
     *         Sadece oracle adresi çağırabilir.
     * @param _jobId İş ID'si
     * @param _score 0-100 arası AI uyumluluk skoru
     * @param _reportHash IPFS hash - detaylı AI raporu
     */
    function submitAIScore(
        uint256 _jobId,
        uint8 _score,
        string calldata _reportHash
    ) external jobExists(_jobId) onlyOracle {
        Job storage job = jobs[_jobId];
        require(job.status == JobStatus.Delivered, "Work not delivered yet");
        require(_score <= 100, "Score must be 0-100");

        job.aiScore = _score;
        job.aiReportHash = _reportHash;
        job.status = JobStatus.AIScored;
        job.aiScoredAt = block.timestamp;

        emit AIScoreSubmitted(_jobId, _score, _reportHash);
    }

    /**
     * @notice Müşteri işi onaylar ve ödeme freelancer'a aktarılır.
     * @param _jobId İş ID'si
     */
    function approveAndRelease(uint256 _jobId)
        external
        jobExists(_jobId)
        onlyClient(_jobId)
    {
        Job storage job = jobs[_jobId];
        require(job.status == JobStatus.AIScored, "AI score not submitted yet");

        job.status = JobStatus.Completed;

        (bool sent, ) = job.freelancer.call{value: job.amount}("");
        require(sent, "Payment transfer failed");

        emit JobApproved(_jobId, job.amount);
    }

    /**
     * @notice Müşteri revizyon talep eder.
     *         AI skoru >= 75 olmalı ve revize hakkı kalmış olmalı.
     * @param _jobId İş ID'si
     * @param _reason Revizyon nedeni
     */
    function requestRevision(
        uint256 _jobId,
        string calldata _reason
    ) external jobExists(_jobId) onlyClient(_jobId) {
        Job storage job = jobs[_jobId];
        require(job.status == JobStatus.AIScored, "AI score not submitted yet");
        require(job.aiScore >= MIN_SCORE_FOR_REVISION, "Score too low for revision");
        require(job.revisionsLeft > 0, "No revisions left");

        job.revisionsLeft--;
        job.totalRevisions++;
        job.status = JobStatus.InRevision;

        emit RevisionRequested(_jobId, job.revisionsLeft, _reason);
    }

    /**
     * @notice Dispute (anlaşmazlık) modu açar.
     *         AI skoru yüksek olmasına rağmen müşteri red ederse.
     *         Sadece müşteri veya freelancer açabilir.
     * @param _jobId İş ID'si
     */
    function openDispute(uint256 _jobId) external jobExists(_jobId) {
        Job storage job = jobs[_jobId];
        require(
            msg.sender == job.client || msg.sender == job.freelancer,
            "Only parties can dispute"
        );
        require(
            job.status == JobStatus.AIScored ||
            job.status == JobStatus.InRevision,
            "Cannot dispute in current status"
        );

        job.status = JobStatus.Disputed;

        emit DisputeOpened(_jobId, msg.sender);
    }

    /**
     * @notice Admin dispute'u çözer. Parayı yüzdesel olarak böler.
     * @param _jobId İş ID'si
     * @param _freelancerPercent Freelancer'a gidecek yüzde (0-100)
     */
    function resolveDispute(
        uint256 _jobId,
        uint8 _freelancerPercent
    ) external jobExists(_jobId) onlyAdmin {
        Job storage job = jobs[_jobId];
        require(job.status == JobStatus.Disputed, "Job not in dispute");
        require(_freelancerPercent <= 100, "Invalid percentage");

        job.status = JobStatus.Completed;

        uint256 freelancerAmount = (job.amount * _freelancerPercent) / 100;
        uint256 clientRefund = job.amount - freelancerAmount;

        if (freelancerAmount > 0) {
            (bool sent1, ) = job.freelancer.call{value: freelancerAmount}("");
            require(sent1, "Freelancer payment failed");
        }

        if (clientRefund > 0) {
            (bool sent2, ) = job.client.call{value: clientRefund}("");
            require(sent2, "Client refund failed");
        }

        emit DisputeResolved(_jobId, freelancerAmount, clientRefund);
    }

    /**
     * @notice 30 gün geçtiyse ve kimse işi almadıysa, ilan kapanır ve para iade edilir.
     * @param _jobId İş ID'si
     */
    function autoCloseExpired(uint256 _jobId) external jobExists(_jobId) {
        Job storage job = jobs[_jobId];
        require(job.status == JobStatus.Open, "Job not open");
        require(block.timestamp >= job.deadline, "Job not expired yet");

        job.status = JobStatus.Cancelled;

        (bool sent, ) = job.client.call{value: job.amount}("");
        require(sent, "Refund failed");

        emit JobCancelled(_jobId, job.amount);
    }

    /**
     * @notice AI skoru >= 75 ve 72 saat itiraz yoksa, ödeme otomatik serbest kalır.
     * @param _jobId İş ID'si
     */
    function autoRelease(uint256 _jobId) external jobExists(_jobId) {
        Job storage job = jobs[_jobId];
        require(job.status == JobStatus.AIScored, "Not in scored status");
        require(job.aiScore >= MIN_SCORE_FOR_REVISION, "Score too low");
        require(
            block.timestamp >= job.aiScoredAt + AUTO_RELEASE_DELAY,
            "Auto-release delay not passed"
        );

        job.status = JobStatus.Completed;

        (bool sent, ) = job.freelancer.call{value: job.amount}("");
        require(sent, "Payment transfer failed");

        emit AutoReleased(_jobId, job.amount);
    }

    // ─── View Functions ───────────────────────────────────

    /**
     * @notice İş detaylarını döner.
     */
    function getJob(uint256 _jobId)
        external
        view
        jobExists(_jobId)
        returns (Job memory)
    {
        return jobs[_jobId];
    }

    /**
     * @notice Kontrat bakiyesini döner.
     */
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }

    /**
     * @notice Oracle adresini günceller (sadece admin).
     */
    function updateOracle(address _newOracle) external onlyAdmin {
        require(_newOracle != address(0), "Invalid oracle address");
        oracle = _newOracle;
    }
}

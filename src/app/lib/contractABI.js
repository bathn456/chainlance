// Contract ABI for FreelanceEscrow.sol
// This is the interface for interacting with the deployed smart contract

export const CONTRACT_ADDRESS = '0x5FbDB2315678afecb367f032d93F642f64180aa3';

export const FREELANCE_ESCROW_ABI = [
    // === Events ===
    'event JobCreated(uint256 indexed jobId, address indexed client, uint256 amount, string briefHash)',
    'event JobAccepted(uint256 indexed jobId, address indexed freelancer)',
    'event WorkDelivered(uint256 indexed jobId, string deliveryHash)',
    'event AIScoreSubmitted(uint256 indexed jobId, uint256 score, string reportHash)',
    'event JobApproved(uint256 indexed jobId)',
    'event RevisionRequested(uint256 indexed jobId, uint256 revisionsLeft)',
    'event DisputeOpened(uint256 indexed jobId)',
    'event DisputeResolved(uint256 indexed jobId, uint256 clientAmount, uint256 freelancerAmount)',
    'event JobCancelled(uint256 indexed jobId)',
    'event PaymentReleased(uint256 indexed jobId, address indexed to, uint256 amount)',

    // === Read Functions ===
    'function jobs(uint256) view returns (address client, address freelancer, uint256 amount, uint8 status, uint256 aiScore, uint256 revisionsLeft, uint256 createdAt, uint256 deliveredAt, uint256 scoredAt, string briefHash, string deliveryHash)',
    'function jobCount() view returns (uint256)',
    'function oracleAddress() view returns (address)',
    'function REVISION_LIMIT() view returns (uint256)',
    'function AUTO_CLOSE_DAYS() view returns (uint256)',
    'function AUTO_RELEASE_HOURS() view returns (uint256)',
    'function MIN_SCORE_THRESHOLD() view returns (uint256)',

    // === Write Functions ===
    'function createJob(string briefHash) payable',
    'function acceptJob(uint256 jobId)',
    'function deliverWork(uint256 jobId, string deliveryHash)',
    'function submitAIScore(uint256 jobId, uint256 score, string reportHash)',
    'function approveAndRelease(uint256 jobId)',
    'function requestRevision(uint256 jobId)',
    'function openDispute(uint256 jobId)',
    'function resolveDispute(uint256 jobId, uint256 clientPercent)',
    'function autoCloseExpired(uint256 jobId)',
    'function autoRelease(uint256 jobId)',
];

export default { CONTRACT_ADDRESS, FREELANCE_ESCROW_ABI };

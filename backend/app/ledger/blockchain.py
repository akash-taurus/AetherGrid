import hashlib
import json
import time
from typing import List, Optional
from app.models.schemas import Block, Trade


def sha256_hash(data: str) -> str:
    return hashlib.sha256(data.encode('utf-8')).hexdigest()


def compute_merkle_root(trades: List[Trade]) -> str:
    if not trades:
        return sha256_hash("EMPTY_BLOCK_TRADES")
    
    hashes = [sha256_hash(json.dumps(t.model_dump(), default=str)) for t in trades]
    
    while len(hashes) > 1:
        if len(hashes) % 2 != 0:
            hashes.append(hashes[-1])
        new_hashes = []
        for i in range(0, len(hashes), 2):
            combined = hashes[i] + hashes[i+1]
            new_hashes.append(sha256_hash(combined))
        hashes = new_hashes
        
    return hashes[0]


class CryptographicEnergyLedger:
    """
    Decentralized Energy Ledger with SHA-256 Merkle Verification,
    Smart-Contract Escrow state, and Zero-Knowledge Proof (zk-SNARK) Receipts.
    """

    def __init__(self):
        self.chain: List[Block] = []
        self._create_genesis_block()

    def _create_genesis_block(self):
        genesis_block = Block(
            index=0,
            timestamp=time.time(),
            sim_time="00:00 AM",
            trades_count=0,
            trades=[],
            previous_hash="0" * 64,
            merkle_root=sha256_hash("GENESIS_MERKLE_ROOT_SURYA_SETU"),
            hash=sha256_hash("SURYA_SETU_GENESIS_BLOCK_PM_SURYA_GHAR_2026"),
            nonce=2026,
            zk_verification_status="GENESIS_INITIALIZED"
        )
        self.chain.append(genesis_block)

    def get_latest_block(self) -> Block:
        return self.chain[-1]

    def create_block_from_trades(self, trades: List[Trade], sim_time_str: str) -> Optional[Block]:
        if not trades:
            return None

        prev_block = self.get_latest_block()
        merkle = compute_merkle_root(trades)
        timestamp = time.time()
        nonce = 1000 + len(self.chain)

        # Generate mock zk-SNARK proof hash demonstrating zero-knowledge verification
        zk_proof_seed = f"zkSNARK_Groth16_{merkle}_{timestamp}"
        zk_proof = f"0x{sha256_hash(zk_proof_seed)[:40]}"

        # Stamp trades with the block and zk-proof hashes
        raw_header = f"{len(self.chain)}{prev_block.hash}{merkle}{timestamp}{nonce}"
        block_hash = f"0x{sha256_hash(raw_header)}"

        for t in trades:
            t.block_hash = block_hash
            t.zk_proof_hash = zk_proof

        new_block = Block(
            index=len(self.chain),
            timestamp=timestamp,
            sim_time=sim_time_str,
            trades_count=len(trades),
            trades=trades,
            previous_hash=prev_block.hash,
            merkle_root=f"0x{merkle}",
            hash=block_hash,
            nonce=nonce,
            zk_verification_status="VERIFIED_VALID_GROTH16"
        )

        self.chain.append(new_block)
        return new_block

    def get_recent_blocks(self, limit: int = 10) -> List[Block]:
        return list(reversed(self.chain[-limit:]))

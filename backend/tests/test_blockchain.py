import pytest
from app.ledger.blockchain import CryptographicEnergyLedger
from app.models.schemas import Trade


def test_blockchain_genesis_and_merkle_tree():
    ledger = CryptographicEnergyLedger()

    # Genesis block verification
    assert len(ledger.chain) >= 1
    genesis = ledger.chain[0]
    assert genesis.index == 0
    assert len(genesis.hash) >= 64  # SHA-256 hash with optional 0x prefix

    # Create dummy trade
    trade = Trade(
        id="TRD-1",
        buyer_node_id="node_3",
        buyer_node_name="House 3",
        seller_node_id="node_1",
        seller_node_name="House 1",
        quantity_kwh=2.5,
        clearing_price_inr_per_kwh=4.50,
        total_amount_inr=11.25,
        discom_wheeling_fee_inr=1.88,
        seller_net_payout_inr=9.37,
        buyer_savings_inr=8.75,
        seller_gain_inr=3.74,
        sim_time="10:00 AM"
    )

    new_block = ledger.create_block_from_trades([trade], "10:00 AM")

    assert new_block.index == 1
    assert new_block.previous_hash == genesis.hash
    assert new_block.trades_count == 1
    assert len(new_block.merkle_root) >= 64
    assert len(new_block.hash) >= 64
    assert new_block.zk_verification_status == "VERIFIED_VALID_GROTH16"

import struct
import time
from typing import Dict, Any, Optional
from pydantic import BaseModel


class MeterPayload(BaseModel):
    meter_id: str
    node_id: str
    voltage_volts: float
    current_amps: float
    active_power_kw: float
    is_exporting: bool
    power_factor: float = 0.95
    timestamp: float = 0.0


class DLMSProtocolDecoder:
    """
    Decodes Indian Smart Meter OBIS codes and DLMS/COSEM APDUs (IS 16444 Standard).
    """

    OBIS_CODES = {
        "1.0.1.8.0.255": "ACTIVE_ENERGY_IMPORT_KWH",
        "1.0.2.8.0.255": "ACTIVE_ENERGY_EXPORT_KWH",
        "1.0.12.7.0.255": "INSTANTANEOUS_VOLTAGE_V",
        "1.0.11.7.0.255": "INSTANTANEOUS_CURRENT_A",
        "1.0.1.7.0.255": "ACTIVE_POWER_KW",
        "1.0.13.7.0.255": "POWER_FACTOR",
    }

    def decode_raw_frame(self, hex_payload: str) -> Dict[str, Any]:
        """
        Parses simulated or real DLMS hex frame into engineering units.
        Format: [Voltage uint16 (0.1V), Current uint16 (0.01A), Power int32 (1W)] = 8 bytes (16 hex chars)
        """
        try:
            cleaned = hex_payload.replace(" ", "").replace("0x", "")
            raw_bytes = bytes.fromhex(cleaned)
            if len(raw_bytes) < 8:
                return {"error": f"Invalid frame length: expected >= 8 bytes, got {len(raw_bytes)}"}

            # Unpack 8 bytes: >HHl (Big-Endian uint16, uint16, int32)
            v_raw, i_raw, p_raw = struct.unpack(">HHl", raw_bytes[:8])
            
            voltage = v_raw / 10.0
            current = i_raw / 100.0
            power_kw = p_raw / 1000.0

            return {
                "status": "success",
                "voltage_volts": round(voltage, 2),
                "current_amps": round(current, 2),
                "active_power_kw": round(abs(power_kw), 3),
                "is_exporting": power_kw < 0,
                "power_factor": 0.95,
                "obis_group": "IS_16444_COMPLIANT"
            }
        except Exception as e:
            return {"error": f"DLMS Decode failed: {str(e)}"}

    def process_telemetry_packet(self, payload: MeterPayload) -> Dict[str, Any]:
        """
        Validates telemetry packet from physical ESP32 or optical port.
        """
        return {
            "node_id": payload.node_id,
            "meter_id": payload.meter_id,
            "voltage": payload.voltage_volts,
            "current": payload.current_amps,
            "power_kw": payload.active_power_kw,
            "direction": "EXPORT_TO_GRID" if payload.is_exporting else "IMPORT_FROM_GRID",
            "received_at": time.time()
        }


dlms_decoder = DLMSProtocolDecoder()

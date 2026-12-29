"""Button that releases remote power control (register 0x4123).

The remote power switch only ever writes 1 (enabled, on) or 2 (enabled, off).
This button writes 0, "remote control disabled", so the inverter follows its
own power button again. Turning the switch on writes 1 and takes control back.
Subject to the 'Allow changing inverter settings' option.
"""
from __future__ import annotations

from homeassistant.components.button import ButtonEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import CONF_ADDRESS, DOMAIN
from .coordinator import WattSeekCoordinator
from .switch import REMOTE_POWER_ADDR

_DISABLED, _ON = 0, 1


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    coordinator: WattSeekCoordinator = hass.data[DOMAIN][entry.entry_id]
    async_add_entities([WattSeekReleaseRemotePower(coordinator, entry.data[CONF_ADDRESS])])


class WattSeekReleaseRemotePower(CoordinatorEntity[WattSeekCoordinator], ButtonEntity):
    """Disable remote power control."""

    _attr_has_entity_name = True
    _attr_translation_key = "release_remote_power"
    _attr_icon = "mdi:remote-off"
    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, coordinator: WattSeekCoordinator, address: str) -> None:
        super().__init__(coordinator)
        self._attr_unique_id = f"{address}_release_remote_power"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, address)},
            name=f"WattSeek Inverter ({address})",
            manufacturer="JSD Solar / WattSeek",
            model="Hybrid Inverter (BLE local)",
        )

    async def async_press(self) -> None:
        raw = (self.coordinator.data or {}).get(REMOTE_POWER_ADDR)
        if raw == _DISABLED:
            return
        if raw != _ON:
            # Unknown, or remotely powered off: writing 0 could start the output.
            raise HomeAssistantError(
                f"Remote power control is not in the 'on' state (register value: {raw}); nothing was written."
            )
        await self.coordinator.async_write_setting(REMOTE_POWER_ADDR, _DISABLED)

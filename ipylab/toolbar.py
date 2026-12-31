# Copyright (c) ipylab contributors.
# Distributed under the terms of the Modified BSD License.

from collections.abc import Callable
from typing import Any

from ipywidgets import Widget, register
from traitlets import List, Unicode

from ._frontend import module_name, module_version
from .commands import CommandRegistry
from .icon import Icon


@register
class CustomToolbar(Widget):
    _model_name = Unicode("CustomToolbarModel").tag(sync=True)
    _model_module = Unicode(module_name).tag(sync=True)
    _model_module_version = Unicode(module_version).tag(sync=True)

    _toolbar_buttons = List(Unicode(), read_only=True).tag(sync=True)
    commands = None

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.on_msg(self._on_frontend_msg)

    def set_command_registry(self, commands: CommandRegistry) -> None:
        if self.commands is not None:
            raise ValueError("Cannot set command registry twice")
        self.commands = commands

    def _on_frontend_msg(self, _, content, buffers):
        pass

    def add_button(
        self,
        name: str,
        execute: str | Callable,
        args: dict[str, Any] | None = None,
        iconClass: str | None = None,
        icon: Icon | str | None = None,
        label: str | None = None,
        after: str | None = None,
        tooltip: str | None = None,
        className: str | None = None,
    ) -> None:
        if name in self._toolbar_buttons:
            raise ValueError(f"Button {name} is already registered")
        iconMsg = None
        if isinstance(icon, Icon):
            iconMsg = f"IPY_MODEL_{icon.model_id}"
        elif isinstance(icon, str):
            iconMsg = icon

        if callable(execute):
            commandname = f"button_{name}_{execute.__name__}"
            self.commands.add_command(commandname, execute=execute, label=name)
            execute = commandname
        elif not isinstance(execute, str):
            raise TypeError("execute must be a str or callable")

        self.send(
            {
                "func": "addToolbarButton",
                "payload": {
                    "name": name,
                    "execute": execute,
                    "args": args or {},
                    "icon": iconMsg,
                    "iconClass": iconClass,
                    "label": label,
                    "tooltip": tooltip,
                    "after": after,
                    "className": className,
                },
            }
        )

    def remove_button(self, name: str) -> None:
        if name not in self._toolbar_buttons:
            raise ValueError(f"unknown button {name}")
        self.send(
            {
                "func": "removeToolbarButton",
                "payload": {
                    "name": name,
                },
            }
        )

    def list_toolbar_buttons(self) -> list[str]:
        return self._toolbar_buttons

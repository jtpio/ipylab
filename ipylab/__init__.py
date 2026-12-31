# Copyright (c) ipylab contributors.
# Distributed under the terms of the Modified BSD License.

from ._version import __version__
from .icon import Icon
from .jupyterfrontend import JupyterFrontEnd
from .widgets import Panel, SplitPanel

__all__ = ["Icon", "JupyterFrontEnd", "Panel", "SplitPanel", "__version__"]


def _jupyter_labextension_paths():
    return [{"src": "labextension", "dest": "ipylab"}]

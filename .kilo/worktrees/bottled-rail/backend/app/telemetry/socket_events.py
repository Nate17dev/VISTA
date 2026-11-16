from flask_socketio import ConnectionRefusedError, join_room, leave_room

from ..security import token_is_valid


def register_socket_events(socketio):
    @socketio.on("connect")
    def handle_connect(auth=None):
        # Same per-launch token as the REST API, sent as {"token": ...}.
        if not token_is_valid((auth or {}).get("token")):
            raise ConnectionRefusedError("unauthorized")

    @socketio.on("scan:subscribe")
    def handle_subscribe(data):
        scan_id = (data or {}).get("scan_id")
        if scan_id:
            join_room(f"scan:{scan_id}")

    @socketio.on("scan:unsubscribe")
    def handle_unsubscribe(data):
        scan_id = (data or {}).get("scan_id")
        if scan_id:
            leave_room(f"scan:{scan_id}")

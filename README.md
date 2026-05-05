# situm-mcp

> Model Context Protocol (MCP) server for the [Situm](https://situm.com) indoor positioning platform.

Exposes Situm's REST API as MCP tools so AI assistants (Claude, Cursor, etc.) can query buildings, POIs, geofences, real-time positions and analytics using natural language.

## Tools

### Cartography
| Tool | Description |
|---|---|
| `list_buildings` | List all buildings in the account |
| `get_building` | Get details of a specific building |
| `list_floors` | Get floors of a building |
| `list_pois` | List POIs (filterable by floor and type) |
| `get_poi` | Get details of a specific POI |
| `list_geofences` | List geofences of a building |

### Realtime
| Tool | Description |
|---|---|
| `get_realtime_positions` | Current positions of all tracked users/devices |
| `get_building_occupancy` | Occupancy summary per floor |

### Analytics
| Tool | Description |
|---|---|
| `get_visitor_count` | Unique visitors by day or month |
| `get_geofence_sessions` | Entry/exit sessions per geofence |
| `get_last_known_positions` | Last known position of each device |

## Setup

### 1. Get an API key

Go to [Situm Dashboard](https://dashboard.situm.com) → Profile → API Keys and create a **Read-only** key.

### 2. Install

```bash
npm install
npm run build
```

### 3. Configure

```bash
cp .env.example .env
# Edit .env and set your SITUM_API_KEY
```

### 4. Use with Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "situm": {
      "command": "node",
      "args": ["/path/to/situm-mcp/dist/index.js"],
      "env": {
        "SITUM_API_KEY": "your_api_key_here"
      }
    }
  }
}
```

### 5. Test with MCP Inspector

```bash
npm run inspector
```

## Example prompts

- *"List all buildings in my Situm account"*
- *"How many people are in building 123 right now?"*
- *"Show me all POIs on floor 2 of building 456"*
- *"How many visitors did building 789 have last month?"*
- *"Which devices entered the restricted geofence last week?"*

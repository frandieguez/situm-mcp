# situm-mcp

> Model Context Protocol (MCP) server for the [Situm](https://situm.com) indoor positioning platform.

Exposes Situm's REST API as MCP tools so AI assistants (Claude, Cursor, etc.) can query buildings, POIs, geofences, real-time positions and analytics using natural language.

## Tools (41 total)

### Cartography
| Tool | Description |
|---|---|
| `list_buildings` | List all buildings in the account |
| `get_building` | Get details of a specific building |
| `create_building` | Create a new building with location and dimensions |
| `update_building` | Update an existing building's fields |
| `delete_building` | Delete a building irreversibly |
| `get_organization` | Get current organization info |
| `list_floors` | List floors of a building |
| `get_floor` | Get details of a specific floor |
| `create_floor` | Create a new floor in a building |
| `update_floor` | Update an existing floor |
| `delete_floor` | Delete a floor irreversibly |
| `list_pois` | List POIs (filterable by floor and type) |
| `get_poi` | Get details of a specific POI |
| `create_poi` | Create a new POI |
| `update_poi` | Update an existing POI |
| `delete_poi` | Delete a POI irreversibly |
| `create_pois_bulk` | Create multiple POIs in one request |
| `delete_pois_bulk` | Delete multiple POIs in one request |
| `list_geofences` | List geofences of a building |
| `create_geofence` | Create a polygon geofence |
| `update_geofence` | Update an existing geofence |
| `delete_geofence` | Delete a geofence irreversibly |
| `list_poi_categories` | List all POI categories |
| `create_poi_category` | Create a new POI category |
| `update_poi_category` | Update a POI category |
| `delete_poi_category` | Delete a POI category |
| `get_paths` | Get navigation graph (nodes & links) for a building |
| `update_paths` | Update navigation graph for a building |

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
| `get_trajectory` | Historical trajectory data for a user in a time range |

### Users
| Tool | Description |
|---|---|
| `list_users` | List all users with pagination and filters |
| `get_user` | Get details of a specific user |
| `create_user` | Create a new user in the organization |
| `update_user` | Update an existing user |
| `delete_user` | Delete a user irreversibly |
| `get_api_keys` | List positioning API keys for the current user |

### Images
| Tool | Description |
|---|---|
| `upload_image` | Upload an image (base64 or URL) for POI icons, floor maps, etc. |

## Setup

### 1. Get an API key

Go to [Situm Dashboard](https://dashboard.situm.com) → Profile → API Keys and create a **Read-only** key.

### 2. Install

```bash
npm install
npm run build
```

### 3. Configure

### 3.1. Use with Claude Desktop

Add to your `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "situm": {
      "command": "node",
      "args": ["/path/to/situm-mcp/build/index.js"],
      "env": {
        "SITUM_API_KEY": "your_api_key_here"
      }
    }
  }
}
```

### 3.2. Use with OpenCode

Add to your `~/.config/opencode/opencode.json` (or your active profile under `~/.config/opencode/profiles/<profile>/opencode.jsonc`):

```json
{
  "mcp": {
    "situm-mcp": {
      "type": "local",
      "command": ["node", "/path/to/situm-mcp/build/index.js"],
      "enabled": true,
      "environment": {
        "SITUM_API_KEY": "your_api_key_here"
      }
    }
  }
}
```

### 3.3. Use with ChatGPT Desktop

Add to your `~/Library/Application Support/chatgpt/mcp.json`:

```json
{
  "mcp_servers": {
    "situm-mcp": {
      "type": "local",
      "command": "node",
      "args": ["/path/to/situm-mcp/build/index.js"],
      "env": {
        "SITUM_API_KEY": "your_api_key_here"
      }
    }
  }
}
```

### 4. Test with MCP Inspector

```bash
npm run inspector
```

## Example prompts

- *"List all buildings in my Situm account"*
- *"How many people are in building 123 right now?"*
- *"Show me all POIs on floor 2 of building 456"*
- *"How many visitors did building 789 have last month?"*
- *"Which devices entered the restricted geofence last week?"*

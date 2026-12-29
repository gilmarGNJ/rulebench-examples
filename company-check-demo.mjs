/**
 * RuleBench Studio | Company Check | Offline MCP test fixture
 * Requires Node.js 22. Run with --check to see the four built-in scenarios.
 * For stdio clients, use command "node" and this file's absolute path as the only argument.
 * No accounts, network, external data, filesystem reads, supplier checks or payments.
 * Reference examples: https://rulebench-agents.gilmargnj.chatgpt.site/
 */
import { once } from 'node:events'
import { createInterface } from 'node:readline'
import { pathToFileURL } from 'node:url'

const current = '2026-07-28'
const legacy = '2025-11-25'
const versions = [current, legacy]
const versionKey = 'io.modelcontextprotocol/protocolVersion'
const capabilitiesKey = 'io.modelcontextprotocol/clientCapabilities'
const clientKey = 'io.modelcontextprotocol/clientInfo'
const serverInfo = { name: 'rulebench-company-examples', version: '1.0.0' }
const capabilities = { tools: {} }
const scenarios = ['head-office', 'branch', 'closed', 'unavailable']
const examples = new Map(Object.entries({
  "head-office": {
    "synthetic": true,
    "scenario": "head-office",
    "input": {
      "siren": "000000000",
      "siret": "00000000000001",
      "expected_head_office": true
    },
    "result": {
      "status": "MATCH",
      "reasons": [],
      "siren": "000000000",
      "siret": "00000000000001",
      "company_state": "A",
      "establishment_state": "A",
      "is_head_office": true,
      "company_updated_on": "2026-12-25",
      "establishment_updated_on": "2026-12-20",
      "source_url": null,
      "retry_after_seconds": null
    }
  },
  "branch": {
    "synthetic": true,
    "scenario": "branch",
    "input": {
      "siren": "000000000",
      "siret": "00000000000002",
      "expected_head_office": true
    },
    "result": {
      "status": "REVIEW",
      "reasons": [
        "head_office_mismatch"
      ],
      "siren": "000000000",
      "siret": "00000000000002",
      "company_state": "A",
      "establishment_state": "A",
      "is_head_office": false,
      "company_updated_on": "2026-12-25",
      "establishment_updated_on": null,
      "source_url": null,
      "retry_after_seconds": null
    }
  },
  "closed": {
    "synthetic": true,
    "scenario": "closed",
    "input": {
      "siren": "000000000",
      "siret": "00000000000003"
    },
    "result": {
      "status": "REVIEW",
      "reasons": [
        "establishment_closed"
      ],
      "siren": "000000000",
      "siret": "00000000000003",
      "company_state": "A",
      "establishment_state": "F",
      "is_head_office": false,
      "company_updated_on": "2026-12-25",
      "establishment_updated_on": null,
      "source_url": null,
      "retry_after_seconds": null
    }
  },
  "unavailable": {
    "synthetic": true,
    "scenario": "unavailable",
    "input": {
      "siren": "000000000",
      "siret": "00000000000001",
      "expected_head_office": true
    },
    "result": {
      "status": "UNKNOWN",
      "reasons": [
        "timeout"
      ],
      "siren": null,
      "siret": null,
      "company_state": null,
      "establishment_state": null,
      "is_head_office": null,
      "company_updated_on": null,
      "establishment_updated_on": null,
      "source_url": null,
      "retry_after_seconds": null
    }
  }
}))
const statuses = ['MATCH', 'REVIEW', 'UNKNOWN']
const scenarioSchema = { type: 'string', enum: scenarios }
const tool = {
  name: 'rulebench_company_example',
  description: 'Read one local, synthetic French company example. No live lookup or billing.',
  annotations: {
    readOnlyHint: true, idempotentHint: true, destructiveHint: false, openWorldHint: false
  },
  inputSchema: {
    type: 'object', additionalProperties: false, required: ['scenario'],
    properties: { scenario: scenarioSchema }
  },
  outputSchema: {
    type: 'object', additionalProperties: false,
    required: ['synthetic', 'scenario', 'input', 'result'],
    properties: {
      synthetic: { const: true }, scenario: scenarioSchema, input: { type: 'object' },
      result: {
        type: 'object', required: ['status', 'reasons'],
        properties: {
          status: { type: 'string', enum: statuses },
          reasons: { type: 'array', items: { type: 'string' } }
        }
      }
    }
  }
}

const object = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const identity = x => object(x) && typeof x.name === 'string' && typeof x.version === 'string'
const failure = text => ({ isError: true, content: [{ type: 'text', text }] })

function validExample(data, scenario) {
  if (!object(data) || data.synthetic !== true || data.scenario !== scenario) return false
  const { input, result } = data
  // The local generator uses an all-zero company number and no source URL.
  return object(input) && object(result) && input.siren === '000000000'
    && typeof input.siret === 'string' && /^0{12}\d{2}$/.test(input.siret)
    && (result.siren == null || result.siren === input.siren)
    && (result.siret == null || result.siret === input.siret) && result.source_url == null
    && statuses.includes(result.status) && Array.isArray(result.reasons)
    && result.reasons.every(reason => typeof reason === 'string')
}

function example(args, read) {
  if (Object.keys(args).length !== 1 || !examples.has(args.scenario)) {
    return failure('Supply only scenario. Choose head-office, branch, closed or unavailable.')
  }
  const invalid = 'The local synthetic example is missing or invalid.'
  let data
  try {
    data = JSON.parse(read(examples.get(args.scenario)))
  } catch {
    return failure(invalid)
  }
  if (!validExample(data, args.scenario)) return failure(invalid)
  const { synthetic, scenario, input, result } = data
  const structuredContent = { synthetic, scenario, input, result }
  return {
    structuredContent, isError: false,
    content: [{ type: 'text', text: JSON.stringify(structuredContent) }]
  }
}

function error(id, code, message, data) {
  return { jsonrpc: '2.0', id, error: { code, message, data } }
}

function session(read) {
  let phase = 'new'
  return line => {
    let request
    try { request = JSON.parse(line) }
    catch { return error(null, -32700, 'Parse error') }
    if (!object(request) || request.jsonrpc !== '2.0' || typeof request.method !== 'string'
        || 'result' in request || 'error' in request) {
      return error(null, -32600, 'Invalid request')
    }
    const { method, id, params = {} } = request
    if (id === undefined) {
      if (method === 'notifications/initialized' && phase === 'starting' && object(params)) {
        phase = 'ready'
      }
      return
    }
    if (typeof id !== 'string' && !Number.isSafeInteger(id)) {
      return error(null, -32600, 'Invalid request ID')
    }
    const invalid = message => error(id, -32602, message)
    if (!object(params) || ('_meta' in params && !object(params._meta))) {
      return invalid('Expected object parameters')
    }
    const meta = params._meta ?? {}
    const modern = versionKey in meta || capabilitiesKey in meta || clientKey in meta
      || method === 'server/discover'
    const reply = result => ({
      jsonrpc: '2.0', id,
      result: modern ? {
        ...result, resultType: 'complete', _meta: { 'io.modelcontextprotocol/serverInfo': serverInfo }
      } : result
    })

    // Modern calls are independent of any legacy initialization on this process.
    if (modern) {
      const requested = meta[versionKey]
      if (typeof requested !== 'string' || !object(meta[capabilitiesKey])
          || (clientKey in meta && !identity(meta[clientKey]))) {
        return invalid('Expected MCP protocol version and client capabilities in _meta')
      }
      if (requested !== current) {
        return error(id, -32022, 'Unsupported protocol version', { supported: versions, requested })
      }
      if (method === 'server/discover') return reply({ supportedVersions: versions, capabilities })
    } else {
      if (method === 'ping') return reply({})
      if (method === 'initialize') {
        if (phase !== 'new') return error(id, -32600, 'Already initialized')
        if (typeof params.protocolVersion !== 'string' || !object(params.capabilities)
            || !identity(params.clientInfo)) return invalid('Invalid initialization parameters')
        phase = 'starting'
        return reply({ protocolVersion: legacy, capabilities, serverInfo })
      }
      if (phase !== 'ready') return invalid('Supply per-request MCP metadata or finish initialization')
    }

    if (method === 'tools/list') {
      if ('cursor' in params) return invalid('This list has no continuation cursor')
      return reply({ tools: [tool] })
    }
    if (method !== 'tools/call') return error(id, -32601, 'Method not found')
    if (params.name !== tool.name) return invalid('Unknown tool')
    const args = params.arguments === undefined ? {} : params.arguments
    if (!object(args)) return invalid('Expected an arguments object')
    return reply(example(args, read))
  }
}

export async function serve(read = JSON.stringify) {
  const dispatch = session(read)
  const lines = createInterface({ input: process.stdin, crlfDelay: Infinity, terminal: false })
  for await (const line of lines) {
    const response = dispatch(line)
    if (response && !process.stdout.write(JSON.stringify(response) + '\n')) {
      await once(process.stdout, 'drain')
    }
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  if (process.argv[2] === '--check') {
    const expected = ['MATCH', 'REVIEW', 'REVIEW', 'UNKNOWN']
    for (const [i, scenario] of scenarios.entries()) {
      const row = example({ scenario }, JSON.stringify).structuredContent
      if (!row?.synthetic || row.result.status !== expected[i]) throw new Error('Sample check failed')
      console.log(scenario, row.result.status, row.result.reasons.join(', ') || '-')
    }
  } else {
    await serve()
  }
}

import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { generateApi } from 'swagger-typescript-api'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const snapshot = resolve(root, 'src/api/aspirin-swagger.json')
// --sync reads the sibling backend; ordinary generation works from the checked-in snapshot.
if (process.argv.includes('--sync')) {
  const swagger = JSON.parse(await readFile(resolve(root, '../aspirin_back/docs/swagger.json'), 'utf8'))
  swagger.paths = Object.fromEntries(Object.entries(swagger.paths).filter(([path]) => path.startsWith('/aspirin-stages')))
  const names = {
    'GET /aspirin-stages': 'getAspirinStages',
    'POST /aspirin-stages': 'createAspirinStage',
    'GET /aspirin-stages/feed': 'getAspirinFeed',
    'GET /aspirin-stages/draft': 'getAspirinDraft',
    'GET /aspirin-stages/draft-icon': 'getAspirinDraftIcon',
    'PUT /aspirin-stages/draft/publication': 'publishAspirinStage',
    'POST /aspirin-stages/{id}/like': 'setAspirinStageLike',
    'DELETE /aspirin-stages/{id}': 'deleteAspirinStage',
  }
  // The backend deliberately leaves this existing helper route out of Swagger.
  // Describe it in the frontend generation overlay instead of handwriting an Axios call.
  swagger.paths['/aspirin-stages/feed/{id}'] = { get: {
    operationId: 'getAspirinStage', summary: 'Этап синтеза аспирина по ID или следующий этап',
    parameters: [{ name: 'id', in: 'path', type: 'integer', required: true, minimum: 1 }, { name: 'next', in: 'query', type: 'boolean' }],
    responses: { 200: { description: 'OK', schema: { $ref: '#/definitions/handler.AspirinSynthesisStageDataResponse' } } },
  } }
  for (const [path, methods] of Object.entries(swagger.paths)) {
    for (const [method, operation] of Object.entries(methods)) {
      operation.operationId ||= names[`${method.toUpperCase()} ${path}`]
    }
  }
  await writeFile(snapshot, `${JSON.stringify(swagger, null, 2)}\n`)
}
await mkdir(resolve(root, 'src/api/generated'), { recursive: true })
await generateApi({
  input: snapshot, output: resolve(root, 'src/api/generated'),
   fileName: 'Api.ts',apiClassName: 'AspirinApi', 
   httpClientType: 'axios', generateClient: true,
})

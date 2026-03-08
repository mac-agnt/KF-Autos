import { createClient } from '@supabase/supabase-js'
import fs from 'node:fs'
import path from 'node:path'

// Next.js loads .env.local automatically, but this standalone Node script does not.
// We load env vars from .env.local (and .env as fallback) so you can just run:
//   npm run create:demo-admin
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return
  const content = fs.readFileSync(filePath, 'utf8')
  for (const rawLine of content.split('\n')) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const idx = line.indexOf('=')
    if (idx === -1) continue
    const key = line.slice(0, idx).trim()
    let value = line.slice(idx + 1).trim()
    // Remove optional surrounding quotes
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (!(key in process.env)) process.env[key] = value
  }
}

const cwd = process.cwd()
loadEnvFile(path.join(cwd, '.env.local'))
loadEnvFile(path.join(cwd, '.env'))

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceKey) {
  console.error('Missing env vars. Ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY) are set in .env.local')
  process.exit(1)
}

if (
  url.includes('YOUR_PROJECT_ID') ||
  url.includes('your-project.supabase.co') ||
  url.includes('YOUR_PROJECT') ||
  url.includes('example')
) {
  console.error('NEXT_PUBLIC_SUPABASE_URL still looks like a placeholder.')
  console.error('Set it to your real Supabase URL (Settings → API → Project URL), e.g. https://<project-ref>.supabase.co')
  process.exit(1)
}

const supabase = createClient(url, serviceKey)

function getArgValue(flag) {
  const idx = process.argv.indexOf(flag)
  if (idx === -1) return null
  const value = process.argv[idx + 1]
  if (!value || value.startsWith('-')) return null
  return value
}

const DEMO_EMAIL = getArgValue('--email') || process.env.DEMO_ADMIN_EMAIL || 'demo@dealer.com'
const DEMO_PASSWORD =
  getArgValue('--password') || process.env.DEMO_ADMIN_PASSWORD || 'demo1234'

async function main() {
  // 1) Check if the user already exists
  const { data: list, error: listErr } = await supabase.auth.admin.listUsers({ page: 1, perPage: 200 })
  if (listErr) throw listErr

  const existing = list.users.find((u) => u.email?.toLowerCase() === DEMO_EMAIL.toLowerCase())

  if (!existing) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      email_confirm: true,
    })
    if (error) throw error

    console.log(`✓ Created admin user: ${DEMO_EMAIL}`)
    console.log(`  id: ${data.user?.id}`)
    return
  }

  // 2) User exists — reset password (idempotent)
  const { error: updateErr } = await supabase.auth.admin.updateUserById(existing.id, {
    password: DEMO_PASSWORD,
    email_confirm: true,
  })
  if (updateErr) throw updateErr

  console.log(`✓ Admin user already exists: ${DEMO_EMAIL}`)
  console.log('✓ Password was reset to the configured password argument/env var')
}

main().catch((e) => {
  console.error('Failed to create demo admin user:', e?.message || e)
  process.exit(1)
})

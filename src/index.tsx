import { Hono } from 'hono'
import { renderer } from './renderer'
import { getCookie, setCookie, deleteCookie } from 'hono/cookie'

const app = new Hono()

app.use(renderer)

// -------------------------------------------------------
// 목업 사용자 데이터 (실제 프로젝트에서는 DB로 교체)
// -------------------------------------------------------
const MOCK_USERS = [
  { id: 1, email: 'admin@example.com', password: 'admin123', name: '관리자' },
  { id: 2, email: 'user@example.com',  password: 'user123',  name: '일반 사용자' },
]

// -------------------------------------------------------
// 메인 페이지 → 로그인 여부 확인 후 분기
// -------------------------------------------------------
app.get('/', (c) => {
  const session = getCookie(c, 'session')
  if (session) {
    return c.redirect('/dashboard')
  }
  return c.redirect('/login')
})

// -------------------------------------------------------
// 로그인 페이지 (GET)
// -------------------------------------------------------
app.get('/login', (c) => {
  const session = getCookie(c, 'session')
  if (session) return c.redirect('/dashboard')

  const error = c.req.query('error')
  const errorMsg =
    error === 'invalid'   ? '이메일 또는 비밀번호가 올바르지 않습니다.' :
    error === 'required'  ? '이메일과 비밀번호를 모두 입력해주세요.'    :
    null

  return c.render(
    <div class="min-h-screen flex items-center justify-center px-4">
      {/* 카드 */}
      <div class="w-full max-w-md">
        {/* 로고 영역 */}
        <div class="text-center mb-8">
          <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600 shadow-lg mb-4">
            <i class="fas fa-shield-halved text-white text-2xl"></i>
          </div>
          <h1 class="text-3xl font-bold text-white tracking-tight">MyApp</h1>
          <p class="text-slate-400 mt-1 text-sm">계정에 로그인하세요</p>
        </div>

        {/* 폼 카드 */}
        <div class="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl shadow-2xl p-8">
          {/* 에러 메시지 */}
          {errorMsg && (
            <div class="mb-5 flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-xl px-4 py-3">
              <i class="fas fa-circle-exclamation"></i>
              <span>{errorMsg}</span>
            </div>
          )}

          <form method="POST" action="/login" class="space-y-5">
            {/* 이메일 */}
            <div>
              <label class="block text-sm font-medium text-slate-300 mb-1.5" for="email">
                이메일
              </label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                  <i class="fas fa-envelope text-sm"></i>
                </span>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@example.com"
                  autocomplete="email"
                  class="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-sm"
                />
              </div>
            </div>

            {/* 비밀번호 */}
            <div>
              <div class="flex items-center justify-between mb-1.5">
                <label class="block text-sm font-medium text-slate-300" for="password">
                  비밀번호
                </label>
                <a href="/forgot-password" class="text-xs text-blue-400 hover:text-blue-300 transition">
                  비밀번호를 잊으셨나요?
                </a>
              </div>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                  <i class="fas fa-lock text-sm"></i>
                </span>
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  autocomplete="current-password"
                  class="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-sm"
                />
                {/* 비밀번호 표시 토글 버튼 */}
                <button
                  type="button"
                  onclick="togglePassword()"
                  class="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-500 hover:text-slate-300 transition"
                >
                  <i id="eye-icon" class="fas fa-eye text-sm"></i>
                </button>
              </div>
            </div>

            {/* 로그인 유지 */}
            <div class="flex items-center gap-2">
              <input
                id="remember"
                name="remember"
                type="checkbox"
                class="w-4 h-4 accent-blue-500 rounded"
              />
              <label for="remember" class="text-sm text-slate-400 cursor-pointer select-none">
                로그인 상태 유지
              </label>
            </div>

            {/* 로그인 버튼 */}
            <button
              type="submit"
              class="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-semibold text-sm transition shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2"
            >
              <i class="fas fa-right-to-bracket"></i>
              로그인
            </button>
          </form>

          {/* 구분선 */}
          <div class="flex items-center gap-3 my-6">
            <div class="flex-1 h-px bg-white/10"></div>
            <span class="text-xs text-slate-500">또는</span>
            <div class="flex-1 h-px bg-white/10"></div>
          </div>

          {/* SNS 로그인 (UI Only) */}
          <div class="grid grid-cols-2 gap-3">
            <button
              type="button"
              class="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 text-sm font-medium transition"
            >
              <i class="fab fa-google text-red-400"></i>
              Google
            </button>
            <button
              type="button"
              class="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 text-sm font-medium transition"
            >
              <i class="fab fa-github text-white"></i>
              GitHub
            </button>
          </div>
        </div>

        {/* 회원가입 링크 */}
        <p class="text-center text-sm text-slate-500 mt-6">
          계정이 없으신가요?{' '}
          <a href="/register" class="text-blue-400 hover:text-blue-300 font-medium transition">
            회원가입
          </a>
        </p>

        {/* 테스트 계정 안내 */}
        <div class="mt-4 bg-blue-500/10 border border-blue-500/20 rounded-xl px-4 py-3 text-xs text-slate-400">
          <p class="font-semibold text-blue-400 mb-1">
            <i class="fas fa-circle-info mr-1"></i> 테스트 계정
          </p>
          <p>이메일: <span class="text-slate-300">admin@example.com</span></p>
          <p>비밀번호: <span class="text-slate-300">admin123</span></p>
        </div>
      </div>

      {/* 비밀번호 토글 스크립트 */}
      <script dangerouslySetInnerHTML={{ __html: `
        function togglePassword() {
          const pw = document.getElementById('password');
          const icon = document.getElementById('eye-icon');
          if (pw.type === 'password') {
            pw.type = 'text';
            icon.classList.replace('fa-eye', 'fa-eye-slash');
          } else {
            pw.type = 'password';
            icon.classList.replace('fa-eye-slash', 'fa-eye');
          }
        }
      `}} />
    </div>,
    { title: '로그인 — MyApp' }
  )
})

// -------------------------------------------------------
// 로그인 처리 (POST)
// -------------------------------------------------------
app.post('/login', async (c) => {
  const body = await c.req.parseBody()
  const email    = (body['email']    as string || '').trim()
  const password = (body['password'] as string || '').trim()
  const remember = !!body['remember']

  if (!email || !password) {
    return c.redirect('/login?error=required')
  }

  const user = MOCK_USERS.find(u => u.email === email && u.password === password)
  if (!user) {
    return c.redirect('/login?error=invalid')
  }

  // 세션 쿠키 설정 (실제 프로젝트에서는 JWT 또는 서버 세션 사용 권장)
  const sessionValue = btoa(JSON.stringify({ id: user.id, name: user.name, email: user.email }))
  setCookie(c, 'session', sessionValue, {
    httpOnly: true,
    path: '/',
    maxAge: remember ? 60 * 60 * 24 * 7 : 60 * 60 * 2, // 7일 or 2시간
    sameSite: 'Lax',
  })

  return c.redirect('/dashboard')
})

// -------------------------------------------------------
// 대시보드 (로그인 후)
// -------------------------------------------------------
app.get('/dashboard', (c) => {
  const session = getCookie(c, 'session')
  if (!session) return c.redirect('/login')

  let user = { name: '사용자', email: '' }
  try {
    user = JSON.parse(atob(session))
  } catch {}

  return c.render(
    <div class="min-h-screen flex items-center justify-center px-4">
      <div class="w-full max-w-md text-center">
        {/* 성공 아이콘 */}
        <div class="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-500/20 border border-green-500/30 mb-6">
          <i class="fas fa-circle-check text-green-400 text-3xl"></i>
        </div>

        <h1 class="text-3xl font-bold text-white mb-2">
          안녕하세요, <span class="text-blue-400">{user.name}</span>님!
        </h1>
        <p class="text-slate-400 mb-1 text-sm">{user.email}</p>
        <p class="text-slate-500 mb-8 text-sm">로그인이 성공적으로 완료되었습니다.</p>

        <div class="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6 text-left space-y-3">
          <div class="flex items-center gap-3 text-sm text-slate-300">
            <i class="fas fa-user w-5 text-blue-400 text-center"></i>
            <span>이름: <strong class="text-white">{user.name}</strong></span>
          </div>
          <div class="flex items-center gap-3 text-sm text-slate-300">
            <i class="fas fa-envelope w-5 text-blue-400 text-center"></i>
            <span>이메일: <strong class="text-white">{user.email}</strong></span>
          </div>
          <div class="flex items-center gap-3 text-sm text-slate-300">
            <i class="fas fa-clock w-5 text-blue-400 text-center"></i>
            <span>로그인 시간: <strong class="text-white" id="login-time"></strong></span>
          </div>
        </div>

        <form method="POST" action="/logout">
          <button
            type="submit"
            class="w-full py-2.5 rounded-xl bg-red-600/80 hover:bg-red-500 text-white font-semibold text-sm transition flex items-center justify-center gap-2"
          >
            <i class="fas fa-right-from-bracket"></i>
            로그아웃
          </button>
        </form>

        <script dangerouslySetInnerHTML={{ __html: `
          document.getElementById('login-time').textContent = new Date().toLocaleString('ko-KR');
        `}} />
      </div>
    </div>,
    { title: '대시보드 — MyApp' }
  )
})

// -------------------------------------------------------
// 로그아웃
// -------------------------------------------------------
app.post('/logout', (c) => {
  deleteCookie(c, 'session', { path: '/' })
  return c.redirect('/login')
})

export default app

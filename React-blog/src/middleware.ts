import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  // 現在アクセスしようとしているURLのパスを取得
  const path = request.nextUrl.pathname;

  // 1. ログイン画面自体はチェックを除外（リダイレクトループ防止の最重要ポイント）
  if (path.startsWith('/admin/login')) {
    return NextResponse.next();
  }

  // 2. /admin 以下のページにアクセスした時だけ、ログインと権限をチェックする
  if (path.startsWith('/admin')) {
    const session = await auth();

    // 管理者(ADMIN)か編集者(EDITOR)ならアクセス許可
    if (session?.user && ['ADMIN', 'EDITOR'].includes(session.user.role)) {
      return NextResponse.next();
    }

    // 未ログイン、または権限がない場合はログイン画面へリダイレクト
    // (request.url を基準にすることで、CodespacesのURLが自動的に適用されます)
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  // 3. それ以外の一般のブログ記事やトップページは、誰でも見られるようにそのまま通す
  return NextResponse.next();
}

export const config = {
  // 処理を軽くするため、画像やNext.jsの裏側システム関連（_nextなど）のみ除外する
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
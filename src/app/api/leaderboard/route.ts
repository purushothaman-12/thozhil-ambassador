import { getSessionUser } from '@/lib/authSession';
import { leaderboardService } from '@/server/services/leaderboardService';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const rawScope = searchParams.get('scope')?.toLowerCase();
    const scope: 'global' | 'college' = rawScope === 'college' ? 'college' : 'global';
    const collegeId = searchParams.get('collegeId') || undefined;
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '50', 10) || 50));

    // Get currentUser if authenticated to enrich response with personal position
    const currentUser = await getSessionUser(request);

    const [rankings, userRank] = await Promise.all([
      leaderboardService.getLeaderboard(scope, collegeId, limit),
      currentUser
        ? leaderboardService.getUserRank(
            currentUser.id,
            scope,
            scope === 'college' ? collegeId || currentUser.collegeId || undefined : undefined
          )
        : Promise.resolve(null),
    ]);

    return NextResponse.json({
      success: true,
      scope,
      collegeId: scope === 'college' ? (collegeId || currentUser?.collegeId || null) : null,
      rankings,
      userRank: userRank
        ? {
            rank: userRank.rank,
            totalPoints: userRank.totalPoints,
            userId: currentUser?.id,
            userName: currentUser?.name,
          }
        : null,
      updatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('[GET /api/leaderboard] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

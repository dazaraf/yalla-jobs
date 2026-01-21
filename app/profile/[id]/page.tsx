import { getProfileById, getProfileEndorsements } from '@/actions/auth'
import { getEthosProfile } from '@/lib/ethos'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { ProfileActions } from './profile-actions'

interface ProfilePageProps {
  params: { id: string }
}

export async function generateMetadata({ params }: ProfilePageProps): Promise<Metadata> {
  const profile = await getProfileById(params.id)
  if (!profile) return { title: 'Profile Not Found' }
  return {
    title: `${profile.name} | Paprikos`,
    description: profile.bio || `View ${profile.name}'s profile on Paprikos`,
  }
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const profile = await getProfileById(params.id)

  if (!profile) {
    notFound()
  }

  const ethos = await getEthosProfile(profile.user.walletAddress)
  const endorsements = await getProfileEndorsements(params.id)

  const shortenedAddress = `${profile.user.walletAddress.slice(0, 6)}...${profile.user.walletAddress.slice(-4)}`

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="container mx-auto px-6 py-12">
        {/* Back Link */}
        <Link
          href="/seekers"
          className="inline-flex items-center gap-2 text-zinc-400 hover:text-white transition-colors mb-8"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Browse
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Profile */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header Card */}
            <div className="p-8 rounded-2xl bg-gradient-to-br from-zinc-800/50 to-zinc-900/50 border border-zinc-800">
              <div className="flex items-start gap-6">
                <div
                  className="w-20 h-20 rounded-2xl flex items-center justify-center text-white font-bold text-3xl flex-shrink-0"
                  style={{
                    background: `linear-gradient(135deg,
                      hsl(${parseInt(profile.user.walletAddress.slice(2, 6), 16) % 360}, 60%, 45%),
                      hsl(${parseInt(profile.user.walletAddress.slice(6, 10), 16) % 360}, 60%, 55%))`
                  }}
                >
                  {profile.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-white mb-2">{profile.name}</h1>
                  <p className="text-zinc-500 font-mono text-sm">{shortenedAddress}</p>
                </div>
              </div>

              {/* Bio */}
              {profile.bio && (
                <p className="text-zinc-300 mt-6 leading-relaxed">{profile.bio}</p>
              )}

              {/* Skills */}
              <div className="flex flex-wrap gap-2 mt-6">
                {(profile.skillTags || []).map((skill: string) => (
                  <span
                    key={skill}
                    className="px-3 py-1.5 rounded-lg text-sm font-medium bg-zinc-800 text-zinc-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              {/* Telegram */}
              <div className="mt-6 p-4 rounded-xl bg-zinc-800/50 border border-zinc-700">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-orange-400" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                  </svg>
                  <span className="text-orange-400 font-medium">{profile.telegramHandle}</span>
                </div>
              </div>
            </div>

            {/* Endorsements */}
            <div className="p-8 rounded-2xl bg-gradient-to-br from-zinc-800/50 to-zinc-900/50 border border-zinc-800">
              <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <svg className="w-5 h-5 text-orange-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                Endorsements ({profile.endorsementCount})
              </h2>

              {endorsements.length > 0 ? (
                <div className="space-y-4">
                  {endorsements.map((endorsement) => (
                    <div
                      key={endorsement.id}
                      className="p-4 rounded-xl bg-zinc-800/50 border border-zinc-700"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-medium text-white">{endorsement.endorserName}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-700 text-zinc-400">
                          {endorsement.relationshipTag}
                        </span>
                      </div>
                      <p className="text-zinc-400 text-sm">{endorsement.message}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-zinc-500 text-center py-8">No endorsements yet</p>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Actions */}
            <ProfileActions
              profileId={params.id}
              seekerName={profile.name}
              walletAddress={profile.user.walletAddress}
              telegramHandle={profile.telegramHandle}
            />

            {/* Ethos Score */}
            {ethos.score && (
              <div className="p-6 rounded-2xl bg-gradient-to-br from-zinc-800/50 to-zinc-900/50 border border-zinc-800">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-xl">🛡️</span>
                  <a
                    href="https://www.ethos.network/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-lg font-semibold text-white hover:text-orange-400 transition-colors"
                  >
                    Ethos Score
                  </a>
                </div>
                <div className="text-4xl font-bold text-orange-400 mb-4">{ethos.score}</div>
                <p className="text-xs text-zinc-500 mb-4">
                  Ethos is a web3 reputation protocol that tracks on-chain credibility
                </p>
                {ethos.vouchers && ethos.vouchers.length > 0 && (
                  <div>
                    <p className="text-sm text-zinc-400 mb-2">Vouched by:</p>
                    <div className="space-y-1">
                      {ethos.vouchers.map((v: { address: string; name: string }) => (
                        <p key={v.address} className="text-sm text-zinc-300">{v.name}</p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Stats */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-zinc-800/50 to-zinc-900/50 border border-zinc-800">
              <h3 className="text-sm font-medium text-zinc-400 mb-4">Profile Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Skills</span>
                  <span className="text-white font-medium">{(profile.skillTags || []).length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Endorsements</span>
                  <span className="text-white font-medium">{profile.endorsementCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Member since</span>
                  <span className="text-white font-medium">
                    {new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

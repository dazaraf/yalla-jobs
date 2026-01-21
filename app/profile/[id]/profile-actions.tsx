'use client'

import { useState, useEffect } from 'react'
import { useAccount } from 'wagmi'
import { EndorseModal } from '@/components/endorse-modal'
import { getUserProfile } from '@/actions/auth'

interface ProfileActionsProps {
  profileId: string
  seekerName: string
  walletAddress: string
  telegramHandle: string
}

export function ProfileActions({
  profileId,
  seekerName,
  walletAddress,
  telegramHandle,
}: ProfileActionsProps) {
  const { address, isConnected } = useAccount()
  const [showContact, setShowContact] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showEndorseModal, setShowEndorseModal] = useState(false)
  const [endorserProfile, setEndorserProfile] = useState<{ name: string; telegram: string } | null>(null)
  const [noProfile, setNoProfile] = useState(false)

  const isOwnProfile = isConnected && address?.toLowerCase() === walletAddress.toLowerCase()

  useEffect(() => {
    if (isConnected && address) {
      getUserProfile(address).then((user) => {
        if (user?.profile) {
          setEndorserProfile({
            name: user.profile.name,
            telegram: user.profile.telegramHandle,
          })
          setNoProfile(false)
        } else {
          setNoProfile(true)
        }
      })
    }
  }, [isConnected, address])

  const handleEndorseClick = () => {
    if (!isConnected) {
      alert('Please connect your wallet to endorse')
      return
    }
    if (isOwnProfile) {
      alert('You cannot endorse yourself')
      return
    }
    if (noProfile) {
      alert('You need to create a profile before endorsing others')
      return
    }
    setShowEndorseModal(true)
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(telegramHandle)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <>
      <div className="p-6 rounded-2xl bg-gradient-to-br from-zinc-800/50 to-zinc-900/50 border border-zinc-800">
        <h3 className="text-sm font-medium text-zinc-400 mb-4">Actions</h3>

        {!showContact ? (
          <div className="space-y-3">
            <button
              onClick={() => setShowContact(true)}
              className="w-full py-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-medium transition-colors"
            >
              Contact
            </button>
            <button
              onClick={handleEndorseClick}
              disabled={isOwnProfile}
              className={`w-full py-3 rounded-lg font-medium transition-colors ${
                isOwnProfile
                  ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                  : 'bg-orange-500/20 text-orange-400 hover:bg-orange-500/30'
              }`}
            >
              Endorse
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex-1 px-4 py-3 rounded-lg bg-zinc-800 font-mono text-orange-400">
                {telegramHandle}
              </div>
              <button
                onClick={handleCopy}
                className="p-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 transition-colors"
              >
                {copied ? (
                  <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                )}
              </button>
            </div>
            <button
              onClick={() => setShowContact(false)}
              className="w-full text-sm text-zinc-500 hover:text-zinc-400"
            >
              Hide contact
            </button>
          </div>
        )}
      </div>

      <EndorseModal
        isOpen={showEndorseModal}
        onClose={() => setShowEndorseModal(false)}
        profileId={profileId}
        seekerName={seekerName}
        endorserName={endorserProfile?.name}
        endorserWallet={address}
        onSuccess={() => window.location.reload()}
      />
    </>
  )
}

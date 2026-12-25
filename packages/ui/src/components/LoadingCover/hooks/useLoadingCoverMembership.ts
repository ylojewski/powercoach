import { useLayoutEffect, useRef } from 'react'

import { type LoadingCoverRegistryContextValue } from '../constants/loadingCoverCoordinatorContext'

export interface UseLoadingCoverMembershipProps {
  registry: LoadingCoverRegistryContextValue | null
  value: boolean | (() => boolean)
}

export function useLoadingCoverMembership({
  registry,
  value
}: UseLoadingCoverMembershipProps): void {
  const member = useRef(Symbol('loading-cover-member')).current
  const removeMember = registry?.removeMember
  const setMember = registry?.setMember

  useLayoutEffect(() => {
    if (!removeMember) return
    return () => removeMember(member)
  }, [member, removeMember])

  useLayoutEffect(() => {
    setMember?.(member, typeof value === 'function' ? value() : value)
  }, [member, setMember, value])
}

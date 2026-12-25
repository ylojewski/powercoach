import { useCallback, useMemo, useRef, useState } from 'react'

import { type LoadingCoverRegistryContextValue } from '../constants/loadingCoverCoordinatorContext'

export interface UseLoadingCoverRegistryResult {
  everyMemberResolved: boolean
  readEveryMemberResolved: () => boolean
  registry: LoadingCoverRegistryContextValue
  someMemberActive: boolean
}

export function useLoadingCoverRegistry(): UseLoadingCoverRegistryResult {
  // Child layout effects register before the enclosing cascade reports to its parent.
  // Read that live membership during the commit and use an immutable snapshot for render.
  const members = useRef(new Map<symbol, boolean>())
  const [values, setValues] = useState<boolean[]>([])
  const setMember = useCallback((member: symbol, value: boolean) => {
    if (members.current.get(member) === value) return
    members.current.set(member, value)
    setValues([...members.current.values()])
  }, [])
  const removeMember = useCallback((member: symbol) => {
    if (members.current.delete(member)) setValues([...members.current.values()])
  }, [])
  const registry = useMemo<LoadingCoverRegistryContextValue>(
    () => ({ removeMember, setMember }),
    [removeMember, setMember]
  )

  return {
    everyMemberResolved: values.every(Boolean),
    readEveryMemberResolved: () => [...members.current.values()].every(Boolean),
    registry,
    someMemberActive: values.some(Boolean)
  }
}

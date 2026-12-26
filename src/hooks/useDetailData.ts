import { useEffect, useState } from 'react'

interface DetailDataState<T> {
  id: string
  data: T | null
  error: Error | null
  loading: boolean
}

export function useDetailData<T>(id: string | undefined, loader: (id: string) => Promise<T>) {
  const [state, setState] = useState<DetailDataState<T>>({
    id: id ?? '',
    data: null,
    error: null,
    loading: Boolean(id),
  })

  useEffect(() => {
    if (!id) return

    let active = true

    loader(id).then(
      (data) => {
        if (active) setState({ id, data, error: null, loading: false })
      },
      (error: unknown) => {
        if (!active) return
        setState({
          id,
          data: null,
          error: error instanceof Error ? error : new Error(String(error)),
          loading: false,
        })
      },
    )

    return () => {
      active = false
    }
  }, [id, loader])

  return state.id === (id ?? '')
    ? state
    : { id: id ?? '', data: null, error: null, loading: Boolean(id) }
}

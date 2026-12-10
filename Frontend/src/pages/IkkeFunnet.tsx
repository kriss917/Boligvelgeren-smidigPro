import { Button } from '../components/Button'
import { PageTitle } from '../components/PageTitle'

export function IkkeFunnet() {
  return (
    <div className="mx-auto max-w-xl">
      <PageTitle undertekst="Denne siden finnes ikke i prototypen.">Fant ikke siden</PageTitle>
      <Button to="/">Til alle boliger</Button>
    </div>
  )
}

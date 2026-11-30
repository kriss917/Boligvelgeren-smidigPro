import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AppProvider } from './state/AppProvider'
import { AlleBoliger } from './pages/AlleBoliger'
import { Viktig } from './pages/Viktig'
import { Passer } from './pages/Passer'
import { Modell } from './pages/Modell'
import { Bolig } from './pages/Bolig'
import { MeldInteresse } from './pages/MeldInteresse'
import { Takk } from './pages/Takk'
import { SammenlignSide } from './pages/SammenlignSide'
import { Favoritter } from './pages/Favoritter'
import { IkkeFunnet } from './pages/IkkeFunnet'

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<AlleBoliger />} />
            <Route path="viktig" element={<Viktig />} />
            <Route path="passer" element={<Passer />} />
            <Route path="modell" element={<Modell />} />
            <Route path="bolig/:id" element={<Bolig />} />
            <Route path="meld-interesse" element={<MeldInteresse />} />
            <Route path="takk" element={<Takk />} />
            <Route path="sammenlign" element={<SammenlignSide />} />
            <Route path="favoritter" element={<Favoritter />} />
            <Route path="*" element={<IkkeFunnet />} />
          </Route>
        </Routes>
      </AppProvider>
    </BrowserRouter>
  )
}

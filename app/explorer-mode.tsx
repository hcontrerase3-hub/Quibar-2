import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Volume2 } from 'lucide-react';
import type { Catalog, Place } from './map-types';
import './explorer-mode.css';

const TerritoryMap = lazy(() => import('./territory-map'));
const EMPTY_KEYS: string[] = [];

// Cada misión vincula una pista y un dato educativo con el nombre de un lugar del catálogo.
const missions = [
  {
    name: 'Kayak Las Aves', title: '¡Al agua!', icon: '🚣',
    clue: '¿Dónde podemos remar? Toca el marcador de Kayak Las Aves.',
    fact: 'En el mapa, el azul te ayuda a reconocer el agua. Busca el río Biobío.',
  },
  {
    name: 'Parque La Herradura', title: '¡Hora de comer!', icon: '🍽️',
    clue: '¿Dónde podemos comer? Toca el marcador de Parque La Herradura.',
    fact: 'Parque La Herradura es un restaurante en el sector La Herradura, en Santa Bárbara.',
  },
  {
    name: 'Abejas sin Fronteras', title: 'El secreto de la miel', icon: '🐝',
    clue: '¿Dónde encontramos miel? Busca Abejas sin Fronteras.',
    fact: 'Este emprendimiento de Santa Bárbara ofrece miel y elabora velas con cera de abeja.',
  },
  {
    name: 'Artesanía Nativa', title: 'Manos que crean', icon: '🎨',
    clue: 'Encuentra Artesanía Nativa. ¿Dónde se crean o restauran piezas?',
    fact: 'En Artesanía Nativa elaboran artículos con materiales rústicos y restauran piezas.',
  },
  {
    name: 'Cabañas Rapa', title: 'Un lugar para descansar', icon: '🏡',
    clue: '¿Dónde podríamos alojarnos? Busca el marcador de Cabañas Rapa.',
    fact: 'Cabañas Rapa ofrece alojamiento para descansar y disfrutar de la naturaleza.',
  },
  {
    name: 'Pastelería Dona Silvia', title: 'Una parada dulce', icon: '🧁',
    clue: '¿Dónde encontrarías algo dulce? Busca Pastelería Dona Silvia.',
    fact: 'Pastelería Dona Silvia prepara productos dulces en Santa Bárbara.',
  },
  {
    name: 'Copihues de Rucalhue', title: 'Un vivero en Quilaco', icon: '🌺',
    clue: '¿Qué emprendimiento lleva el nombre de una flor? Busca Copihues de Rucalhue.',
    fact: 'Copihues de Rucalhue es un vivero en Vaitea, en el kilómetro 30 de la ruta Q-75, Quilaco.',
  },
  {
    name: 'Turismo Rumbo Sur', title: 'Una excursión guiada', icon: '🧭',
    clue: '¿Quién nos puede guiar en una excursión? Toca Turismo Rumbo Sur.',
    fact: 'Turismo Rumbo Sur organiza excursiones con guías locales.',
  },
  {
    name: 'Santo Café', title: 'Una pausa dulce', icon: '🍪',
    clue: 'Busca Santo Café. Es un lugar donde puedes encontrar algo dulce.',
    fact: 'Santo Café ofrece café de grano y dulces en Santa Bárbara.',
  },
  {
    name: 'Refugio Las Taguas', title: 'Descanso en familia', icon: '🛖',
    clue: 'Si quisieras pasar la noche en el circuito, podrías buscar Refugio Las Taguas.',
    fact: 'Refugio Las Taguas ofrece alojamiento en Santa Bárbara.',
  },
];

export default function ExplorerMode({catalog, onExit}: {catalog: Catalog; onExit: () => void}) {
  // El progreso vive en esta pantalla y vuelve a cero al salir y entrar de nuevo.
  const [step, setStep] = useState(0);
  const [found, setFound] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showChoices, setShowChoices] = useState(false);
  const [feedback, setFeedback] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  // Una ficha real puede jugarse desde la lista mientras se verifica su ubicación.
  const choices = catalog.places.filter(place =>
    !place.demo && missions.some(mission => mission.name === place.name));
  const mapChoices = choices.filter(place => place.located &&
    Number.isFinite(place.latitude) && Number.isFinite(place.longitude));
  const mission = missions[step];
  const target = choices.find(place => place.name === mission?.name);
  const complete = step === missions.length;
  const targetOnMap = mapChoices.some(place => place.key === target?.key);

  // Al cambiar de misión, mueve el foco al título y detiene la lectura anterior.
  useEffect(() => {
    heading.current?.focus();
    return () => window.speechSynthesis?.cancel();
  }, [step]);

  // Los marcadores y la lista alternativa llaman a la misma validación.
  function discover(place: Place) {
    if (found || complete) return;
    if (place.key !== target?.key) {
      setFeedback(targetOnMap ? '¡Casi! Prueba otro marcador o toca Ver pista.' : '¡Casi! Prueba otro lugar de la lista.');
      return;
    }
    setFound(true);
    setFeedback('');
  }

  // Limpia las ayudas de la misión anterior antes de pasar a la siguiente.
  function advance() {
    setFound(false);
    setShowHint(false);
    setShowChoices(false);
    setFeedback('');
    setStep(step + 1);
  }

  // La lectura usa la síntesis de voz del navegador del tótem.
  function listen(text: string) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-CL';
    window.speechSynthesis.speak(utterance);
  }

  // La tarjeta muestra la pista, el dato descubierto o el cierre según el progreso.
  const message = complete ? `¡Encontraste los ${missions.length} lugares del circuito!` :
    found ? mission.fact : targetOnMap ? mission.clue : target
      ? `Ubicación por confirmar. Busca ${mission.name} en la lista.`
      : 'Este lugar no está disponible ahora. Puedes volver al mapa.';

  return <main className="quibar-explorer" data-mission={Math.min(step, missions.length - 1)} data-found={found}>
    <header>
      <strong><img className="quibar-explorer-mascot" src="/quibar/idle.png" alt=""/> Explora con Quíbar</strong>
      <button type="button" onClick={onExit}><ArrowLeft aria-hidden="true" size={19}/> Volver al mapa</button>
    </header>
    <section className="quibar-explorer-map" aria-label="Mapa de las misiones">
      <Suspense fallback={<p role="status">Preparando el mapa…</p>}>
        <TerritoryMap catalog={catalog} places={mapChoices} selected={found ? target?.key ?? null : null}
          route={null} suggested={EMPTY_KEYS} resetKey={step} view="circuit"
          highlighted={!complete && showHint && targetOnMap && target ? [target.key] : EMPTY_KEYS}
          spotlight={!complete && (showHint || found) && targetOnMap && target ? {key: target.key} : null}
          onSelect={discover}/>
      </Suspense>
    </section>
    <aside aria-label="Misión de Quíbar">
      <div className="quibar-adventure-card">
        <div className="quibar-adventure-hero">
          <img src="/quibar/idle.png" alt="" />
          <span aria-hidden="true">{complete ? '🏆' : mission.icon}</span>
        </div>
        <ol className="quibar-adventure-stamps" aria-label="Progreso de las misiones">
          {missions.map((item, index) => {
            const done = index < step + Number(found);
            return <li key={item.name} data-done={done} aria-current={!found && index === step ? 'step' : undefined}>
              <span aria-hidden="true">{done ? '✓' : item.icon}</span>
              <span className="sr-only">{item.title}{done ? ' completada' : ''}</span>
            </li>;
          })}
        </ol>
      <p className="quibar-explorer-progress">{step + Number(found)} de {missions.length} lugares descubiertos</p>
      <h1 ref={heading} tabIndex={-1}>{complete ? '¡Misión cumplida!' : found ? '¡Lo encontraste!' : mission.title}</h1>
      {found && target && <p className="quibar-discovery-name">{target.name}</p>}
      {found && target?.photos[0] && <img src={target.photos[0].url} alt={target.photos[0].alt || target.name}/>}
      <p aria-live="polite">{message}</p>
      {feedback && <p role="status">{feedback}</p>}
      <div className="quibar-explorer-actions">
        {'speechSynthesis' in window && <button type="button" onClick={() => listen(message)}><Volume2 aria-hidden="true" size={19}/> Escuchar</button>}
        {!found && !complete && target && <>
          {targetOnMap && <button type="button" onClick={() => setShowHint(value => !value)}>{showHint ? 'Ocultar pista' : 'Ver pista'}</button>}
          {targetOnMap && <button type="button" onClick={() => setShowChoices(value => !value)} aria-expanded={showChoices}>Elegir de la lista</button>}
        </>}
        {found && <button type="button" className="quibar-explorer-primary" onClick={advance}>{step === missions.length - 1 ? 'Terminar' : 'Siguiente misión'}</button>}
        {complete && <button type="button" className="quibar-explorer-primary" onClick={onExit}>Volver al mapa</button>}
      </div>
      {!found && !complete && (showChoices || !targetOnMap) && target && <ul>
        {choices.map(place => <li key={place.key}><button type="button" onClick={() => discover(place)}>{place.name}</button></li>)}
      </ul>}
      </div>
    </aside>
  </main>;
}

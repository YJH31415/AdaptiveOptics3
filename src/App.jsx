import { useEffect, useMemo, useState } from 'react';
import { Activity, Aperture, Atom, CircleDot, Gauge, Play, RotateCcw, SlidersHorizontal, Waves } from 'lucide-react';
import FieldCanvas from './components/FieldCanvas.jsx';
import TrendChart from './components/TrendChart.jsx';
import { correctedPhase, makeCorrection, makePhase, rms, strehlEstimate } from './simulation/optics.js';

const N = 64;
export default function App() {
  const [strength, setStrength] = useState(1.15);
  const [gain, setGain] = useState(.82);
  const [running, setRunning] = useState(true);
  const [enabled, setEnabled] = useState(true);
  const [time, setTime] = useState(0);
  const [history, setHistory] = useState([]);
  const phase = useMemo(() => makePhase(N, strength, 12, time), [strength, time]);
  const correction = useMemo(() => enabled ? makeCorrection(phase, gain) : new Float32Array(phase.length), [phase, enabled, gain]);
  const residual = useMemo(() => correctedPhase(phase, correction), [phase, correction]);
  const rawRms = rms(phase), residualRms = rms(residual);
  const strehl = strehlEstimate(residualRms);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setTime(t => t + .08), 100);
    return () => clearInterval(id);
  }, [running]);
  useEffect(() => {
    setHistory(h => [...h, { error: residualRms }].slice(-70));
  }, [residualRms]);
  const reset = () => { setStrength(1.15); setGain(.82); setEnabled(true); setTime(0); setHistory([]); setRunning(true); };
  return <div className="app-shell">
    <header className="topbar"><a className="brand" href="#home"><span className="brand-mark"><Aperture size={21}/></span><span>AO<span className="brand-light"> / LAB</span></span></a><div className="top-meta"><span className="live-dot"/>{running ? 'LIVE SIMULATION' : 'SIMULATION PAUSED'}<span className="version">EDU v1.0</span></div></header>
    <main className="main-content">
      <section className="hero" id="home"><div className="eyebrow"><Atom size={14}/> ADAPTIVE OPTICS RESEARCH INTERFACE</div><h1>Correct the wave.<br/><span>Reveal the universe.</span></h1><p>대기 난류로 왜곡된 파면을 측정하고, 변형 거울로 보정하는 적응 광학 실험실입니다.</p></section>
      <section className="metrics">
        <Metric icon={<Waves/>} label="INPUT WAVEFRONT RMS" value={rawRms.toFixed(3)} unit="rad"/>
        <Metric icon={<Activity/>} label="RESIDUAL RMS ERROR" value={residualRms.toFixed(3)} unit="rad"/>
        <Metric icon={<Gauge/>} label="STREHL ESTIMATE" value={(strehl*100).toFixed(1)} unit="%"/>
        <Metric icon={<CircleDot/>} label="AO CORRECTION" value={enabled ? 'ACTIVE' : 'OFF'} unit=""/>
      </section>
      <section className="workspace">
        <div className="section-heading"><div><div className="eyebrow">01 / WAVEFRONT MONITORING</div><h2>파면 상태 모니터링</h2></div><span className="status-pill"><span className="live-dot"/> REAL-TIME</span></div>
        <div className="field-grid">
          <FieldCanvas phase={phase} size={N} title="ATMOSPHERIC DISTORTION"/>
          <FieldCanvas phase={residual} size={N} title="CORRECTED RESIDUAL"/>
          <FieldCanvas phase={phase} size={N} title="SHACK–HARTMANN SLOPES" spots/>
        </div>
        <div className="field-note"><span className="note-dot"/> 색상은 파면 위상 편차를 나타냅니다. 십자 표시는 센서 렌즈렛의 측정 위치를 단순화해 표현합니다.</div>
      </section>
      <section className="lower-grid">
        <div className="panel controls"><div className="section-heading compact"><div><div className="eyebrow">02 / SYSTEM CONTROL</div><h2>실험 파라미터</h2></div><SlidersHorizontal size={19}/></div>
          <Control label="대기 난류 강도" value={strength} min={0} max={2.5} step={.05} onChange={setStrength} display={strength.toFixed(2)}/>
          <Control label="거울 보정 이득" value={gain} min={0} max={1} step={.01} onChange={setGain} display={gain.toFixed(2)}/>
          <div className="control-divider"/>
          <div className="toggle-row"><div><b>Adaptive Optics</b><small>변형 거울 보정 적용</small></div><button className={`toggle ${enabled?'on':''}`} onClick={()=>setEnabled(v=>!v)} aria-label="Toggle adaptive optics"><span/></button></div>
          <div className="button-row"><button className="primary-btn" onClick={()=>setRunning(v=>!v)}>{running ? '일시정지' : <><Play size={15}/> 시뮬레이션 실행</>}</button><button className="icon-btn" onClick={reset} title="초기화"><RotateCcw size={17}/></button></div>
        </div>
        <div className="panel analysis"><div className="section-heading compact"><div><div className="eyebrow">03 / PERFORMANCE ANALYSIS</div><h2>보정 성능 분석</h2></div><Activity size={19}/></div>
          <div className="chart-title">RESIDUAL ERROR · PHASE RMS</div><TrendChart data={history.length ? history : [{error:residualRms}]}/>
          <div className="analysis-stats"><div><span>오차 감소율</span><b>{rawRms > 0 ? Math.max(0, (1-residualRms/rawRms)*100).toFixed(1) : '0.0'}%</b></div><div><span>센서 렌즈렛</span><b>64 <small>개</small></b></div><div><span>거울 액추에이터</span><b>49 <small>개</small></b></div></div>
        </div>
      </section>
      <section className="method-panel"><div className="eyebrow">SYSTEM PIPELINE</div><div className="pipeline">{['대기 난류','파면 센서','오차 추정','변형 거울','영상 개선'].map((s,i)=><div className="pipeline-step" key={s}><span>0{i+1}</span><b>{s}</b>{i!==4&&<i>→</i>}</div>)}</div><p>현재 버전은 교육용 위상 스크린과 비례 보정 모델을 사용합니다. 실제 Shack–Hartmann 복원, 액추에이터 influence function, 회절 기반 PSF는 후속 단계에서 정밀 모델로 확장할 수 있습니다.</p></section>
      <footer>ADAPTIVE OPTICS LAB <span>Built for learning · YJH31415</span></footer>
    </main>
  </div>;
}
function Metric({icon,label,value,unit}) { return <div className="metric-card"><div className="metric-icon">{icon}</div><div className="metric-label">{label}</div><div className="metric-value">{value}<small>{unit}</small></div></div>; }
function Control({label,value,min,max,step,onChange,display}) { return <div className="control"><div className="control-label"><label>{label}</label><b>{display}</b></div><input type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(Number(e.target.value))}/><div className="range-labels"><span>{min}</span><span>{max}</span></div></div>; }
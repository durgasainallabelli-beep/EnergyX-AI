import React,{Suspense,lazy} from 'react';
import {Zap,Building2,ShieldCheck,LogIn,Home,Activity,Camera,ChartNoAxesCombined,TrendingUp,TriangleAlert,Lightbulb,Leaf,FileDown,Settings,SlidersHorizontal,MessageCircle,UserCircle} from 'lucide-react';
import LiveGraphics from './LiveGraphics.jsx';
const CityScene=lazy(()=>import('./CityScene.jsx'));
export function City({motion=true,mode='city'}){return <Suspense fallback={<LiveGraphics kind="city" motion={motion}/>}><CityScene motion={motion} mode={mode}/></Suspense>}
export function Welcome({ws,onExplore,motion}){
 return <div className="welcome"><div className="welcome-top"><div className="brand"><div className="brandmark"><Zap fill="currentColor"/></div><div>EnergiX<span> AI</span><small>ENERGY INTELLIGENCE</small></div></div><button onClick={()=>onExplore('Overview')}><Building2 size={17}/> Explore campus</button></div>
 <div className="welcome-layout"><section className="welcome-feature"><div className="welcome-intro"><h1>Power a smarter<br/><em>tomorrow.</em></h1><p>Monitor your energy, understand consumption and explore an intelligent campus powered by a software-only digital twin.</p></div><div className="welcome-city"><City motion={motion}/><div className="city-label"><span className="live-dot"/> Live smart-city visualization <small>Illustrative model · simulated data</small></div></div><div className="welcome-benefits"><div><Activity size={20}/><span>Energy intelligence</span></div><div><Building2 size={20}/><span>3D digital twin</span></div><div><Leaf size={20}/><span>Carbon footprint insights</span></div></div></section>
 <section className="signin-card"><div className="signin-icon"><ShieldCheck size={29}/></div><h2>Welcome to EnergiX AI</h2><p>Sign in to your personal energy workspace and securely save your daily energy usage.</p>{ws.ready?<a className="auth-link signin-main" href="/signin-with-chatgpt?return_to=%2F" target="_top"><LogIn size={19}/> Sign in / Create account</a>:<p role="status">Connecting to secure sign-in…</p>}<p className="signin-note">Your login ID and credentials are managed by the secure ChatGPT account provider. EnergiX AI never stores your password.</p><div className="signin-divider"><span>or</span></div><button className="guest-action" onClick={()=>onExplore('Overview')}>Explore as a guest</button><p className="guest-note">Campus simulations are available to everyone. Sign in to save personal records.</p></section></div><div className="welcome-foot"><span>EnergiX AI · Smart energy management</span><span>Privacy-first account access · Software-only simulation</span></div></div>
}
const pageInfo={
 'AI Assistant':[MessageCircle,'Your energy intelligence assistant','Ask questions about energy use, budgets and efficiency.','assistant'],
 'Profile':[UserCircle,'Your personal workspace','Manage account access and your preferences.','profile'],
 'Properties':[Building2,'Your places, one workspace','Manage separate homes, offices and buildings with independent energy records.','home'],
 'My energy':[Home,'Your energy, in focus','Manage personal consumption, daily costs and your monthly budget.','home'],
 'Appliance scanner':[Camera,'Scan and verify electrical ratings','Read a device label and calculate its estimated energy consumption.','scanner'],
 'Overview':[Activity,'A connected campus','Understand demand, energy flows and potential efficiency improvements.','overview'],
 'Digital twin':[Building2,'Explore the intelligent campus','Inspect rooms and observe the simulated building demand.','twin'],
 'Analytics':[ChartNoAxesCombined,'Understand consumption patterns','Compare room-level usage and appliance categories.','analytics'],
 'Forecast':[TrendingUp,'Anticipate future demand','Explore weekly predictions and holdout forecast error.','forecast'],
 'Anomalies':[TriangleAlert,'Identify unusual demand','Detect abnormal simulated energy use and inspect affected rooms.','anomaly'],
 'Recommendations':[Lightbulb,'Prioritize energy improvements','Review actions based on simulated readings and usage patterns.','recommendations'],
 'Savings simulator':[SlidersHorizontal,'Model efficiency improvements','Compare possible reductions, costs and grid-energy savings.','savings'],
 'Reports':[FileDown,'Turn insights into evidence','Export the simulated data and analytical results.','reports'],
 'Settings':[Settings,'Manage your workspace','Configure energy tariffs and simulation assumptions.','settings']
};
export function PageScene({page,motion,children}){
 const [Icon,title,desc,variant]=pageInfo[page]||pageInfo.Overview;
 return <section className={'district-hero district-'+variant}><div className="district-copy"><span className="district-icon"><Icon size={22}/></span><h2>{title}</h2><p>{desc}</p>{children}</div><div className="district-art">{['scanner','savings','analytics','twin'].includes(variant)?<City mode={variant} motion={motion}/>:<LiveGraphics kind={variant==='assistant'?'network':'city'} variant={variant} motion={motion}/>}<small>Illustrative smart city</small></div></section>
}

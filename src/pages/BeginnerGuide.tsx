import {
  ArrowDownRight,
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Crosshair,
  Heart,
  Lightbulb,
  Shield,
  Sparkles,
  Swords,
  Users,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import './BeginnerGuide.css'
import { useGame } from '../hooks/useGame'

const firstTeam = [
  {
    icon: Crosshair,
    title: 'A source of damage',
    text: 'Choose someone who can pressure the right target: area damage helps against groups, while focused damage helps against a priority target.',
  },
  {
    icon: Shield,
    title: 'A frontline',
    text: 'A Tank helps your team survive. Early on, having at least one defensive option is usually more useful than fielding four fragile characters.',
  },
  {
    icon: Heart,
    title: 'Sustain',
    text: 'Healing, shields, or damage reduction can fill this role. Not every team needs a dedicated Healer if its kits already keep the team alive.',
  },
  {
    icon: Zap,
    title: 'A utility piece',
    text: 'A Supporter, Disruptor, or second damage dealer can complete your plan: speed up your team, boost damage, or disrupt the enemy.',
  },
]

const milestones = [
  {
    number: '01',
    title: 'Complete a four-character team',
    text: 'Choose characters that cover damage and survivability. Use this first team to progress and learn what your account is still missing.',
  },
  {
    number: '02',
    title: 'Invest with intention',
    text: 'Focus upgrades on the four characters you actually use. Check each character guide to prioritize skills, stats, and runes that fit their kit.',
  },
  {
    number: '03',
    title: 'Expand into the next game mode',
    text: 'Once your core team is working, build additional teams for Arena, Guild Battle, and Guild Conquest. Each mode asks for something different.',
  },
]

const quickLinks = [
  { label: 'Tier List', to: '/zone-nova/tier-list', icon: Sparkles },
  { label: 'Team Builder', to: '/zone-nova/tools/team-building', icon: Users },
  { label: 'Characters', to: '/zone-nova/characters', icon: BookOpen },
]

export default function BeginnerGuide() {
  const game = useGame()
  if (!game.hasGuides) {
    return (
      <div className="page">
        <header className="tier-page-heading">
          <div>
            <span className="eyebrow">{game.name}</span>
            <h1>Beginner Guide</h1>
            <p className="page-intro">There are no guides for this game yet.</p>
          </div>
        </header>
        <Link className="primary-button" to="/contribute">Help contribute</Link>
      </div>
    )
  }

  return (
    <div className="page beginner-page">
      <header className="beginner-hero">
        <div className="beginner-hero-copy">
          <div className="beginner-kicker">
            <span>ZONE NOVA</span>
            <span className="beginner-kicker-divider" />
            <span>BEGINNER FIELD GUIDE</span>
          </div>
          <h1>
            Start with a plan.
            <span>Not with random pulls.</span>
          </h1>
          <p>
            A practical route to building your first team, choosing banners with
            intention, and figuring out what to do next — without needing a
            perfect account.
          </p>
          <div className="beginner-hero-actions">
            <a href="#primeiro-time" className="beginner-primary-link">
              Build my first team <ArrowRight size={17} />
            </a>
            <a href="#banners" className="beginner-secondary-link">
              Banner priorities
            </a>
          </div>
        </div>
        <div className="beginner-hero-art" aria-hidden="true">
          <div className="beginner-orbit beginner-orbit-outer" />
          <div className="beginner-orbit beginner-orbit-inner" />
          <div className="beginner-orbit-core"><Sparkles size={35} /></div>
          <span className="beginner-orbit-dot beginner-orbit-dot-one" />
          <span className="beginner-orbit-dot beginner-orbit-dot-two" />
          <span className="beginner-orbit-dot beginner-orbit-dot-three" />
        </div>
        <div className="beginner-hero-index" aria-hidden="true">FIELD NOTES · 01</div>
      </header>

      <div className="beginner-principles" aria-label="Three principles for getting started">
        <div>
          <span className="beginner-principle-number">01</span>
          <p><strong>Complete your team</strong><small>Before chasing upgrades.</small></p>
        </div>
        <div>
          <span className="beginner-principle-number">02</span>
          <p><strong>Cover your gaps</strong><small>A Tank and healing help early on.</small></p>
        </div>
        <div>
          <span className="beginner-principle-number">03</span>
          <p><strong>Keep your options open</strong><small>Not every banner is a priority.</small></p>
        </div>
      </div>

      <nav className="beginner-toc" aria-label="In this guide">
        <span>IN THIS GUIDE</span>
        <a href="#primeiro-time">Your first team</a>
        <a href="#banners">Banners &amp; pulls</a>
        <a href="#progresso">Progress plan</a>
        <a href="#modos">Game modes</a>
        <a href="#armadilhas">Common pitfalls</a>
      </nav>

      <section className="beginner-section" id="primeiro-time">
        <div className="beginner-section-heading">
          <span className="beginner-section-number">01</span>
          <div>
            <span className="beginner-eyebrow">YOUR FOUNDATION</span>
            <h2>Build a team that can hold its own</h2>
            <p>You bring four characters into battle. There is no single required lineup: think about the job each character does.</p>
          </div>
        </div>
        <div className="beginner-role-grid">
          {firstTeam.map(({ icon: Icon, title, text }) => (
            <article className="beginner-role-card" key={title}>
              <span className="beginner-role-icon"><Icon size={19} /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <div className="beginner-callout">
          <Lightbulb size={19} />
          <p><strong>Synergy matters more than labels.</strong> Roles can overlap: a character might deal damage and protect the team. Check skills, element, and faction — compatible pairs can activate a Combo passive.</p>
        </div>
        <Link className="beginner-inline-link" to="/zone-nova/tools/team-building">
          Try the team builder <ArrowRight size={16} />
        </Link>
      </section>

      <section className="beginner-section" id="banners">
        <div className="beginner-section-heading">
          <span className="beginner-section-number">02</span>
          <div>
            <span className="beginner-eyebrow">PULL WITH A PURPOSE</span>
            <h2>Choose banners to solve a problem</h2>
            <p>Your best pull is not necessarily the newest character — it is the one who completes a plan you want to play.</p>
          </div>
        </div>

        <div className="beginner-banner-grid">
          <article className="beginner-banner-card beginner-banner-standard">
            <div className="beginner-card-topline"><span>A GOOD FIRST STOP</span><span className="beginner-card-mark">A</span></div>
            <h3>Standard character banner</h3>
            <p>Use the focus choices to cover roles you are missing. Tanks and Healers are especially useful early on.</p>
            <div className="beginner-pick-list">
              <div><Shield size={16} /><span><strong>Tank</strong><small>Pennie is one standard option.</small></span></div>
              <div><Heart size={16} /><span><strong>Healer</strong><small>Joan of Arc is one standard option.</small></span></div>
              <div><Swords size={16} /><span><strong>Damage or utility</strong><small>Arthur or Merlin for damage; Horus for disruption and utility.</small></span></div>
            </div>
            <div className="beginner-card-note">
              <Check size={15} />
              <span>Once you have a Tank and Healer, adjust your focus choices to improve your chances of finding a damage dealer you like.</span>
            </div>
          </article>

          <article className="beginner-banner-card beginner-banner-limited">
            <div className="beginner-card-topline"><span>PICK YOUR TARGET</span><span className="beginner-card-mark">B</span></div>
            <h3>Limited banners</h3>
            <p>Limited characters often bring powerful tools and can speed up your progress. Still, the meta changes — nobody is guaranteed to stay on top forever.</p>
            <ul className="beginner-check-list">
              <li><Check size={15} />Does your team need their role or mechanic?</li>
              <li><Check size={15} />Do you like the character and their playstyle?</li>
              <li><Check size={15} />Do they work with the characters you own?</li>
            </ul>
            <div className="beginner-card-note beginner-note-purple">
              <Sparkles size={15} />
              <span>Pull because you want the character, not because you fear missing the next “must-have.” Power creep is part of the game.</span>
            </div>
          </article>
        </div>

        <div className="beginner-warning">
          <ArrowDownRight size={18} />
          <p><strong>Save your premium currency:</strong> do not spend crystals to buy pulls for the standard banner. Early on, expanding your character roster is generally more valuable than pulling on the standard Remembrance banner: new characters also unlock more scenes and improve event bonuses.</p>
        </div>
      </section>

      <section className="beginner-section" id="progresso">
        <div className="beginner-section-heading">
          <span className="beginner-section-number">03</span>
          <div>
            <span className="beginner-eyebrow">ONE STEP AT A TIME</span>
            <h2>Your progress roadmap</h2>
            <p>Your account grows more smoothly when every new investment has a clear purpose.</p>
          </div>
        </div>
        <div className="beginner-milestones">
          {milestones.map(({ number, title, text }, index) => (
            <article className="beginner-milestone" key={number}>
              <div className="beginner-milestone-track">
                <span>{number}</span>
                {index < milestones.length - 1 && <i />}
              </div>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="beginner-build-tip">
          <BookOpen size={20} />
          <div>
            <strong>Do not equip runes on autopilot.</strong>
            <p>Runes have a main stat, substats, and set bonuses (triggered by 2 or 4 pieces). Open a character guide to see which stats scale with their kit. For Healers, Healing Bonus is situational: first prioritize the stats that strengthen their kit, important thresholds, and survivability.</p>
          </div>
        </div>
      </section>

      <section className="beginner-section" id="modos">
        <div className="beginner-section-heading">
          <span className="beginner-section-number">04</span>
          <div>
            <span className="beginner-eyebrow">ONCE YOUR CORE IS READY</span>
            <h2>Expand into the game modes</h2>
            <p>Do not try to solve everything at once. Build your next team when the content actually calls for it.</p>
          </div>
        </div>
        <div className="beginner-mode-grid">
          <article><span className="beginner-mode-icon"><Swords size={18} /></span><div><h3>Arena</h3><p>Start with one main PvP team. Improve that lineup before splitting your attention.</p></div><span className="beginner-mode-count">1 team</span></article>
          <article><span className="beginner-mode-icon"><Users size={18} /></span><div><h3>Guild Battle</h3><p>Build two PvP teams. Either team can attack or defend, so you can use both lineups for either role.</p></div><span className="beginner-mode-count">2 teams</span></article>
          <article><span className="beginner-mode-icon"><Compass size={18} /></span><div><h3>Guild Conquest</h3><p>Prepare three PvE teams. Different elements help you face bosses with different weaknesses.</p></div><span className="beginner-mode-count">3 teams</span></article>
          <article><span className="beginner-mode-icon"><Sparkles size={18} /></span><div><h3>Trial</h3><p>Faction restrictions reward roster variety. Progress as far as you can, but do not pull just to climb a few more floors.</p></div><span className="beginner-mode-count">No rush</span></article>
        </div>
      </section>

      <section className="beginner-section beginner-mistakes-section" id="armadilhas">
        <div className="beginner-section-heading">
          <span className="beginner-section-number">05</span>
          <div>
            <span className="beginner-eyebrow">SAVE YOURSELF SOME FRUSTRATION</span>
            <h2>Easy pitfalls to avoid</h2>
          </div>
        </div>
        <div className="beginner-mistakes">
          <p><span>01</span><strong>Spending crystals on standard pulls.</strong> Save them for choices you actually want to make.</p>
          <p><span>02</span><strong>Building only by tier list.</strong> A strong character who does not fit your team will not solve every gap.</p>
          <p><span>03</span><strong>Waiting for a perfect team before playing.</strong> Start with what you have, test it, and adjust one piece at a time.</p>
          <p><span>04</span><strong>Pulling just for Trial.</strong> The rewards are good, but there is no need to rush every floor.</p>
        </div>
      </section>

      <section className="beginner-next-step">
        <div className="beginner-next-step-icon"><Compass size={22} /></div>
        <div>
          <span className="beginner-eyebrow">YOUR NEXT STEP</span>
          <h2>Find out what your account needs next.</h2>
          <p>Compare your options, check the guides, and try a few team compositions before choosing your next target.</p>
        </div>
        <div className="beginner-next-links">
          {quickLinks.map(({ label, to, icon: Icon }) => (
            <Link to={to} key={to}><Icon size={16} />{label}<ArrowRight size={15} /></Link>
          ))}
        </div>
      </section>

      <footer className="beginner-sources">
        <span>WANT TO GO DEEPER?</span>
        <a href="https://discord.com/channels/1387388477221634069/1566146388897693787" target="_blank" rel="noreferrer">Official Discord beginner guide <ArrowRight size={13} /></a>
        <a href="https://steamcommunity.com/sharedfiles/filedetails/?id=3823374399" target="_blank" rel="noreferrer">Meob’s early-game guide on Steam <ArrowRight size={13} /></a>
        <a href="https://discord.gg/3MpBNjNMC4" target="_blank" rel="noreferrer">Official Zone Nova Discord <ArrowRight size={13} /></a>
      </footer>
    </div>
  )
}

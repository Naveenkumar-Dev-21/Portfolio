'use client'

import { useState, useRef, useEffect } from 'react'
import { Terminal as TerminalIcon, Maximize2, Minimize2, Copy, Check, RotateCcw } from 'lucide-react'

interface HistoryEntry {
  command: string
  output: React.ReactNode
  time: string
}

const QUICK_COMMANDS = ['help', 'vulns', 'nmap', 'skills', 'projects', 'about', 'clear']

export function CyberTerminal() {
  const [inputVal, setInputVal] = useState('')
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [isExpanded, setIsExpanded] = useState(false)
  const [copied, setCopied] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Initial welcome message
  useEffect(() => {
    setHistory([
      {
        command: 'systemctl status sec-ops.service',
        time: '09:00:00',
        output: (
          <div className="space-y-1 text-caption text-text-secondary">
            <p className="text-accent font-semibold">● sec-ops.service - Penetration Testing & Vulnerability Research Framework</p>
            <p>   Loaded: loaded (/etc/systemd/system/sec-ops.service; enabled)</p>
            <p>   Active: <span className="text-accent font-bold">active (running)</span>; authorized scope in collegiate infrastructure</p>
            <p className="text-text-muted mt-2">Type <span className="text-accent font-bold">help</span> or click the command chips below to execute security routines.</p>
          </div>
        ),
      },
    ])
  }, [])

  // Scroll only the terminal's inner buffer — never the page.
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
  }, [history])

  const executeCommand = (cmd: string) => {
    const trimmed = cmd.trim().toLowerCase()
    if (!trimmed) return

    const now = new Date().toLocaleTimeString('en-US', { hour12: false })

    if (trimmed === 'clear') {
      setHistory([])
      setInputVal('')
      return
    }

    let output: React.ReactNode = null

    switch (trimmed) {
      case 'help':
        output = (
          <div className="space-y-1.5 py-1 text-caption font-mono">
            <div className="text-accent font-semibold">Available Tactical Commands:</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-text-secondary">
              <div><strong className="text-text-primary">vulns</strong> - Display reported CVSS 9.8 vulnerability breakdown</div>
              <div><strong className="text-text-primary">nmap</strong> - Simulate recon & port enumeration scan</div>
              <div><strong className="text-text-primary">about</strong> - Print security researcher bio & affiliations</div>
              <div><strong className="text-text-primary">projects</strong> - List production apps and security labs</div>
              <div><strong className="text-text-primary">skills</strong> - Display offensive security toolkit</div>
              <div><strong className="text-text-primary">contact</strong> - Output direct channels & GPG/email</div>
              <div><strong className="text-text-primary">clear</strong> - Flush the terminal window buffer</div>
            </div>
          </div>
        )
        break

      case 'vulns':
        output = (
          <div className="space-y-2 py-1 text-caption font-mono">
            <div className="flex items-center gap-2 text-red-400 font-bold">
              <span>[!] RECEPTIVE SECURITY ADVISORY ARCHIVE (AUTHORIZED SCOPE)</span>
            </div>
            <div className="p-2.5 rounded bg-surface border border-red-500/30 text-text-secondary space-y-1">
              <p><strong className="text-red-400">FINDING-01:</strong> Remote Code Execution / Auth Bypass Vector</p>
              <p className="text-[11px] text-text-muted">CVSS 3.1 Base: <span className="text-red-400 font-bold">9.8 [CRITICAL]</span> (CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H)</p>
              <p className="text-[11px] text-accent font-medium">Status: ✓ Remediated & Validated via Follow-up Penetration Testing</p>
            </div>
            <div className="p-2.5 rounded bg-surface border border-accent/30 text-text-secondary space-y-1">
              <p><strong className="text-amber-400">SUMMARY:</strong> 9+ Critical In-Scope Flaws Identified</p>
              <p className="text-[11px] text-text-muted">Scope: Internal College Systems · Authorization: Written Institutional Mandate</p>
              <p className="text-[11px] text-accent">Remediation Success: 100% Patch Verification Rate</p>
            </div>
          </div>
        )
        break

      case 'nmap':
        output = (
          <div className="space-y-1 py-1 text-caption font-mono text-text-secondary">
            <p className="text-accent">$ nmap -sV -sC -Pn 10.0.4.0/24 -T4</p>
            <p>Starting Nmap 7.94 ( https://nmap.org )</p>
            <p>Nmap scan report for kec-portal.internal (10.0.4.15)</p>
            <p>Host is up (0.0012s latency).</p>
            <div className="mt-2 text-text-primary">
              <p>PORT     STATE SERVICE     VERSION</p>
              <p>22/tcp   open  ssh         OpenSSH 8.9p1 Ubuntu (Protocol 2.0)</p>
              <p>80/tcp   open  http        nginx/1.18.0</p>
              <p>443/tcp  open  ssl/http    nginx/1.18.0 (TLSv1.3)</p>
              <p>55000/tcp open ssl/wazuh   Wazuh Manager API v4.8</p>
            </div>
            <p className="text-accent mt-1">Recon summary: 4 hosts probed · 0 dropped packets · SIEM log verified</p>
          </div>
        )
        break

      case 'about':
        output = (
          <div className="space-y-1 py-1 text-caption font-mono text-text-secondary">
            <p><strong className="text-text-primary">Analyst:</strong> Naveenkumar Varatharajan</p>
            <p><strong className="text-text-primary">Title:</strong> Penetration Tester & Security Researcher</p>
            <p><strong className="text-text-primary">College:</strong> Kongu Engineering College (B.Tech IT, 2023–2027)</p>
            <p><strong className="text-text-primary">Certifications:</strong> AWS Cloud Practitioner · Oracle Java SE 17 · Fortinet · LetsDefend SOC</p>
            <p><strong className="text-text-primary">Creative:</strong> Author of cybersecurity comic &quot;Twin Protocol&quot;</p>
          </div>
        )
        break

      case 'projects':
        output = (
          <div className="space-y-1.5 py-1 text-caption font-mono text-text-secondary">
            <p className="text-accent font-semibold">Active Deployments & Security Repositories:</p>
            <p>1. <span className="text-text-primary font-bold">Aadhiran Kids Collections:</span> Live MERN E-Commerce Store in Production</p>
            <p>2. <span className="text-text-primary font-bold">Retail Billing & Inventory:</span> Desktop Java/SQL Store System</p>
            <p>3. <span className="text-text-primary font-bold">Wazuh Enterprise SIEM Lab:</span> Centralized Bare-Metal Blue Team Server</p>
            <p>4. <span className="text-text-primary font-bold">Home Lab Architecture:</span> Self-Hosted Linux & Docker Virtualization</p>
            <p>5. <span className="text-text-primary font-bold">CTF Analysis Platform:</span> Exploit Documentation Framework (Python)</p>
          </div>
        )
        break

      case 'skills':
        output = (
          <div className="space-y-1 py-1 text-caption font-mono text-text-secondary">
            <p><span className="text-accent font-bold">[OFFENSIVE]:</span> Nmap, Nuclei, Nikto, Reconnaissance, Service Enumeration, Burp Suite, Bash</p>
            <p><span className="text-accent font-bold">[DEFENSIVE]:</span> Wazuh SIEM, Log Analysis, Incident Response, Threat Intel (MITRE ATT&CK)</p>
            <p><span className="text-accent font-bold">[LANGUAGES]:</span> Python, Bash, Java, JavaScript, TypeScript, SQL</p>
            <p><span className="text-accent font-bold">[SYSTEMS]:</span> Linux Administration, Docker, AWS EC2/S3, Self-Hosting</p>
          </div>
        )
        break

      case 'contact':
        output = (
          <div className="space-y-1 py-1 text-caption font-mono text-text-secondary">
            <p><strong className="text-text-primary">Email:</strong> naveenkumar2006.kongu@gmail.com</p>
            <p><strong className="text-text-primary">GitHub:</strong> https://github.com/Naveenkumar-Dev-21</p>
            <p><strong className="text-text-primary">LinkedIn:</strong> linkedin.com/in/naveenkumarv-varatharajan</p>
            <p><strong className="text-text-primary">TryHackMe:</strong> tryhackme.com/p/naveenkumar03585</p>
          </div>
        )
        break

      default:
        output = (
          <p className="text-caption font-mono text-red-400">
            command not found: {trimmed}. Type <span className="underline text-accent">help</span> for available commands.
          </p>
        )
    }

    setHistory((prev) => [...prev, { command: cmd, output, time: now }])
    setInputVal('')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    executeCommand(inputVal)
  }

  const handleCopyHistory = () => {
    const text = history.map((h) => `$ ${h.command}`).join('\n')
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={`w-full hud-card cyber-brackets shadow-2xl transition-all duration-300 overflow-hidden ${
      isExpanded ? 'fixed inset-4 sm:inset-10 z-50 max-w-none' : 'relative my-8'
    }`}>
      {/* Terminal Title Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-surface-elevated border-b border-border/80 select-none">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-accent inline-block" />
          </div>
          <span className="text-caption font-mono text-text-muted ml-2 flex items-center gap-1.5">
            <TerminalIcon className="w-3.5 h-3.5 text-accent" />
            <span>naveen@sec-ops: ~ (zsh)</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleCopyHistory}
            className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-surface transition-colors"
            title="Copy command history"
            aria-label="Copy terminal buffer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-accent" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={() => executeCommand('clear')}
            className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-surface transition-colors"
            title="Clear buffer"
            aria-label="Clear terminal buffer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-surface transition-colors"
            title={isExpanded ? 'Minimize' : 'Maximize'}
            aria-label="Toggle terminal full size"
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Terminal Screen & Scanline Backdrop */}
      <div 
        ref={scrollRef}
        className={`p-4 sm:p-5 font-mono overflow-y-auto bg-surface/95 scanlines ${
          isExpanded ? 'h-[calc(100%-88px)]' : 'h-72 sm:h-80'
        }`}
        onClick={() => inputRef.current?.focus()}
      >
        <div className="space-y-4">
          {history.map((entry, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-center gap-2 text-caption font-medium">
                <span className="text-accent font-bold">naveen@sec-ops:~$</span>
                <span className="text-text-primary">{entry.command}</span>
                <span className="text-text-muted text-[10px] ml-auto">{entry.time}</span>
              </div>
              <div className="pl-4 border-l border-border/80 ml-1">
                {entry.output}
              </div>
            </div>
          ))}

          {/* Current Input Prompt */}
          <form onSubmit={handleSubmit} className="flex items-center gap-2 text-caption font-medium pt-1">
            <span className="text-accent font-bold flex-shrink-0">naveen@sec-ops:~$</span>
            <input
              ref={inputRef}
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="type 'help' or click quick commands..."
              className="w-full bg-transparent border-none outline-none text-text-primary font-mono text-caption placeholder:text-text-muted/60 focus:ring-0 p-0"
              autoComplete="off"
              spellCheck="false"
            />
          </form>
        </div>
      </div>

      {/* Quick Command Chips Toolbar */}
      <div className="px-3 py-2 bg-surface-elevated/90 border-t border-border flex flex-wrap items-center gap-1.5 select-none">
        <span className="text-[11px] font-mono text-text-muted mr-1.5 hidden sm:inline">QUICK RUN:</span>
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => executeCommand(cmd)}
            className="px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-surface hover:bg-accent/15 border border-border hover:border-accent/40 text-text-secondary hover:text-accent transition-colors"
          >
            {cmd}
          </button>
        ))}
      </div>
    </div>
  )
}

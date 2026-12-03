---
title: Long Live Local Development
description: Regent gives your coding agents disposable Linux and macOS machines that run on your own Mac.
date: 2026-12-03
draft: false
---

> **re·gent** /ˈriː.dʒənt/ *(noun)*: from the Latin *regēns* (*regere*, "to guide, direct, or rule"). A person who governs a kingdom while the monarch is a child, absent, ill, or otherwise unable to rule.

Everyone is moving development to the cloud. Claude and Codex have cloud sessions, Amp has Orbs, Grok Build has cloud agents, and a dozen startups are building sandboxes for coding agents.

They exist for a good reason: agents work best when they can install anything, break anything and run as root. But that's not something you want happening on the Mac you use every day.

The cloud isn't the only answer, though. Maybe you don't want to pay for another VPS. Maybe your code shouldn't leave your machine. Maybe you just like how fast local is. **Regent gives your agents a sandbox right on your Mac**, so they can do whatever they need while your own system stays untouched.

## See it in action

Here's the whole loop: create a Linux machine with a desktop and Claude Code inside, copy a tiny web project in, serve it, and open it in the machine's own browser.
<video src="/blog/long-live-local-development/demo.mp4" poster="/blog/long-live-local-development/demo-poster.jpg" autoplay loop muted playsinline controls aria-label="A terminal creates a Regent machine, serves a web page from it, and the page opens in the machine's browser"></video>

```bash
regent create hello --desktop     # a short wizard asks the rest
scp -r hello regent-hello:~       # any project folder on your Mac
regent ssh hello --detach -- 'cd hello && python3 -m http.server 3000'
regent open hello 3000            # in the machine's own browser
```

Prefer your own browser? `regent forward hello 3000` puts it on `localhost:3000` on your Mac, and `regent desktop hello` opens the machine's whole screen in a tab. The first machine of a kind takes a few minutes while Regent builds its image. After that, a new one is ready in seconds.

## A machine for every task

Create as many machines as you need: one per task, a throwaway one for a single run, or a long-lived one you move your whole dev setup into, so your Mac stays clean for everyday use.

Under the hood, Regent uses Apple's `container` and Tart (from Cirrus Labs, now part of OpenAI), so you get native virtualization on Apple silicon:

- **Snapshots** to save a machine and roll it back
- **Network guard** so a machine reaches only what you allow
- **Sleep when idle** so machines you aren't using don't use your resources

## Every OS your agent needs

- Linux containers, headless or with a full desktop
- macOS VMs, with or without Xcode and the iOS simulators
- Open any desktop in your browser, let your agent drive it with computer use, or just grab a screenshot

## Built for agents, and for you

Regent ships with its own agent skill, so your agent already knows how to use it. Point it at a task and watch. If you'd rather stay in control, the dashboard shows every machine and lets you manage them.

Every machine has SSH, for you and your agents. Each one can also join your Tailscale network, so you can reach it from another computer, your iPad or your iPhone. And it works with [Rex](https://www.superlogical.com/) and [Herdr](https://herdr.dev/) just like your Mac or a VPS.

## Long live the king

You're the king. Regent rules while you're away, and the kingdom is still yours when you get back.

<aside class="cta">
<img class="cta-icon" src="/blog/long-live-local-development/icon.png" alt="" width="52" height="52">
<div class="cta-body">
<p class="cta-title">Give your agents a kingdom of their own</p>
<p class="cta-text">Disposable Linux and macOS machines on your Mac, made and thrown away in seconds.</p>
</div>
<a class="cta-button" href="https://regent.c4n.dev/" target="_blank" rel="noopener noreferrer">Get Regent <span aria-hidden="true">→</span></a>
</aside>

---

## Sources

- [Claude Code on the web](https://code.claude.com/docs/en/claude-code-on-the-web): Claude's cloud sessions
- [Codex cloud](https://developers.openai.com/codex/cloud/environments): OpenAI Codex's cloud environments
- [Amp Orbs](https://ampcode.com/docs/orbs): Amp's cloud sandboxes for agents
- [Grok Build cloud agents](https://cursor.com/cloud): agents that run in Grok Build's cloud
- [Apple container](https://github.com/apple/container): Linux containers as lightweight VMs on Apple silicon
- [Tart](https://tart.run/): macOS and Linux VMs on Apple silicon
- [Tailscale](https://tailscale.com/): private networking between your devices
- [Rex](https://www.superlogical.com/) and [Herdr](https://herdr.dev/)

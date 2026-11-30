---
title: Home
head_title: Breexzed | Server setup, security & documentation for small teams
description: Infrastructure engineering · Linux, Go, from the kernel up.
# The greentext: written once here, shown in the home page's whoami?.
greentext:
  - "kid from Africa big tech dreams"
  - "internet friend sent pc to begin with"
  - "bricked machine trying to run Linux"
  - "Linux ran LFG!!!"
  - "got fascinated with the machine"
  - "been tinkering ever since"
  - "mfw he realized could make a living with this"
  - "infrastructure engineering"
---

# whoami?

<img class="portrait" src="/assets/portrait.webp" alt="Breexzed portrait" width="132" height="132">

{{greentext}}
I love Linux, music, and the gym, in roughly that order. I'm building foundations in Linux systems and observability, with the long-term goal of working on programmable, kernel-native infrastructure. I enjoy writing programs that watch the machine run from the inside, and rebuilding the technologies I find along the way. I also [set up, secure and document Linux servers for small teams](/offer/), and I write about it from real servers I run.

[Read more about me →](/about/) · [My Linux setup →](/setup/)

## What I'm Up To Now

- **Mastering server-side technologies** on [iximiuz Labs](https://labs.iximiuz.com/u/breexzed), one skill path at a time, in real Linux environments.

- **Contributing to [Nooscope](/#nooscope)** at the [Open Research Institute](https://openresearchinstitute.org/): instruments for seeing how ideas spread.

- **Home labbing** with KVM, libvirt, QEMU, LXD and MAAS, learning Linux internals along the way and documenting the interfaces I run into and what working with them was like.

- **Learning [Freenet](https://freenet.org/)**, to build a federated knowledge system for a [research institute](/#notable-things-i-ve-done).

## Notable Things I've Done

- **Nov 2026:** Received a 3-month open source software grant, funded by [Shane Andersen](https://shaneandersen.com/) through the [Open Research Institute](https://openresearchinstitute.org/), to build a federated knowledge system on Freenet for ORI.

## Projects I've Worked On {#work}

### Nooscope, Open Research Institute — *Nov 2026 – present* {#nooscope}

`JavaScript · Node.js · Cloudflare Workers`

A toolkit of instruments to visualize and make sense of how ideas spread. I'm a member of ORI and a contributor to the project.

- **Community Archive collector:** pulls tweets from the last N hours into the project's posts format, attaches replies to the tweets they answer, and reports every skipped tweet with its reason. First real run: 40 tweets, 34 kept, 0 problems.
- **Bring your own backend:** a small Cloudflare Worker on the free plan that saves datasets and shares them by link. Anyone with the link can view; only the owner's password can save. Tested live with 13,330 posts from the last 24 hours.

[code](https://github.com/Open-Research-Institute/nooscope) · [PR #3](https://github.com/Open-Research-Institute/nooscope/pull/3) · [PR #4](https://github.com/Open-Research-Institute/nooscope/pull/4) · [live](https://openresearchinstitute.org/nooscope/)

### Pulsed — *Oct 2026 – present* {#pulsed}

`Go · Linux /proc · standard library only`

A Linux process monitor in Go, built from /proc up.

- Lists processes from /proc and parses /proc/PID/stat, including process names with spaces and ")".
- 125 lines of Go, 136 lines of tests, CI on every push.
- Next: measure how many short-lived processes a once-per-second read misses, then try eBPF.

[code](https://github.com/breexzed/pulsed)

### svcstat — *Oct 2026 – Nov 2026* {#svcstat}

`Go · systemd · cgroup v2 · standard library only`

Memory and task counters for a systemd service, read from its cgroup.

- Asks systemd for the unit's state and cgroup path, and refuses to read counters for a unit that isn't loaded and running: a stopped unit also has an empty cgroup path.
- Reads `memory.current`, `memory.peak` and `pids.current` from `/sys/fs/cgroup`, and checks every number against `systemctl show`.
- Never prints 0 on a failed read. No result is better than a wrong one.

[code](https://github.com/breexzed/svcstat)

[More projects, in detail →](/projects/)

## Skills

- **Go**: what I build in. Learning it bottom-up, one standard-library package at a time.
- **Linux**: bricked it once, been living in it since. Fedora daily.
- **KVM, QEMU, libvirt**: my home lab runs on them; I'm rebuilding it by hand to make it mine.
- **LXD, MAAS**: next on the path; where I'm heading.
- **Python**: for tools I need today, not for systems.
- **Docker**: I use it, and I learned the hard way that it rewrites your firewall.
- **GitHub Actions**: CI on every push, so I'm not the judge of my own code.
- **Git, Bash**

## Some of My Latest Posts

{{latest_posts}}

[View all posts →](/writing/)

## Where You Can Reach Me

| Platform | Address |
| --- | --- |
| 📧 Email | [breexzed@outlook.com](mailto:breexzed@outlook.com) |
| 🐙 GitHub | [@breexzed](https://github.com/breexzed) |
| 𝕏 X | [@breexzed_](https://x.com/breexzed_) |

<p class="elsewhere">elsewhere: <a rel="me" href="https://mastodon.social/@breexzed">Mastodon</a> · <a rel="me" href="https://codeberg.org/Breexzed">Codeberg</a></p>

---

*Updated Nov 2026.*

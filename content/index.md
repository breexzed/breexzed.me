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
I'm a self-taught infrastructure engineer with an otherworldly love for computers. I'm building foundations in Linux systems and observability, with the long-term goal of working on programmable, kernel-native infrastructure. I enjoy writing programs that watch the machine run from the inside, and rebuilding the technologies I find along the way. I also [set up, secure and document Linux servers for small teams](/offer/), and I write about it from real servers I run. I love music, and lately, the gym. Music is what keeps me in touch with who I truly am. My mind as a reflection of my body is something I take seriously.

[Read more about who I am →](/about/)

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

A toolkit of instruments to visualize and make sense of how ideas spread.

- **Community Archive collector:** one command pulls every tweet from the last N hours (or from one account) out of the Community Archive, ready for Nooscope to map. Under the hood: a Node CLI that writes the project's posts format, threads replies onto the tweets they answer, and logs every skipped tweet with its reason. First real run: 40 tweets, 34 kept, 0 problems.
- **Bring your own backend:** anyone can save a dataset and share it by link, while the site itself stays free and static. Under the hood: a three-route HTTP interface (list, get, save) with two reference servers, a Cloudflare Worker on the free plan and a one-file Node server, plus a test that checks any backend against it. Read-only until the owner turns uploads on. Tested live with 13,330 posts from the last 24 hours.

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

## Tools

- **Build with:** Go · Bash · Python
- **Run on:** Linux (Fedora) · KVM · QEMU · libvirt · LXD · MAAS · Docker
- **Ship with:** Git · GitHub Actions

[My Linux setup →](/setup/)

## Some of My Latest Posts

{{latest_posts}}

[View all posts →](/writing/)

## Where You Can Reach Me

| Platform | Address |
| --- | --- |
| 📧 Email | [hello@breexzed.me](mailto:hello@breexzed.me) |
| 🐙 GitHub | [@breexzed](https://github.com/breexzed) |
| 𝕏 X | [@breexzed_](https://x.com/breexzed_) |

<p class="elsewhere">elsewhere: <a rel="me" href="https://mastodon.social/@breexzed">Mastodon</a> · <a rel="me" href="https://codeberg.org/Breexzed">Codeberg</a></p>

---

*Updated Dec 2026.*

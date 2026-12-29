---
title: Freenet Once Again (Part 2)
tags: [decentralization, memetics, information, freenet, ori]
excerpt: What building a shared observatory taught me about single-server limits — and how to run a Freenet peer yourself.
description: A ground for an observatory.
date: 2026-12-18
card: true
---

**This post is the continuation of [Human Mnemones](https://www.breexzed.me/writing/human-mnemones/).**

## It's all states and semantics, with provenance

Since Part 1 of this post, I've made 3 contributions to [Noöscope](https://github.com/Open-Research-Institute/nooscope) in the form of merged PRs, and I have more awaiting review as we speak.

I worked on [collectors](#g-collector) — basically, scrapers that collect public posts from platforms like X (via the Community Archive) and Substack. I worked on making "[lenses](#g-lens)" run in the browser. Lenses are the different ways scraped datasets from collectors can be viewed to facilitate a specific kind of interpretation, like a map of replies or word counts across essays. I also stood up a small shared server so people don't have to scrape the same conversations over and over. You can try Noöscope yourself [here](https://openresearchinstitute.org/nooscope/).

![13,330 Community Archive posts viewed through Noöscope's map lens](/assets/nooscope-ca-map.webp)

But what's the point? Some of you may be wondering. Why do we need to scrape data from these platforms for some bigger purpose other than just consuming it, which can already be done on the platform itself?

My answer to this is fairly simple. For me and the people I've been working on this with, this is one of the ways we get to fight against living in a world we do not consciously participate in steering. An attempt towards collective sense-making within [hyperbolic meme chambers](https://www.breexzed.me/writing/hyperbolic-meme-chambers/).

Working on this made what I meant by states and semantics in Part 1 much more concrete, in ways I never predicted. Noöscope taught me that the output map isn't really the tool — it's what sits underneath that matters: the raw captured discourse in one standard format, the [**shared state**](#g-shared-state). This is what facilitates lenses, which are just different semantics for making sense of the same datasets. What holds the two together is [**provenance**](#g-provenance): knowing where a piece came from, when it was captured, and who put it there, so you don't have to take any view on trust alone. And this turned out to be a very big deal for establishing an observatory.

Standing up that small shared server, though, brought an old problem right back.

## Demystifying Freenet

Working on open public-interest tooling has helped me understand the limits of single-server hosting in ways that go beyond the idea of it being a single point of failure.

Today, even "open" tools almost always end up running on one person's rented server (VPS). One bill, one bottleneck, and yes, a single point of failure. But the moment an observatory tries to become a shared resource on a rented server, we're faced with a deeper concern: relinquishing epistemic agency.

- Who pays for and maintains the box?
- Who is allowed to write to it? (We immediately needed invite lists, cookies, and trust boundaries.)
- How do we keep raw captured discourse cleanly separated from the lenses people build over it — so anyone looking at a map or a word count can trace it back to what was actually said, by whom, and when? (*"How could I trust you to pass this information to someone else without unknowingly tampering with it?"*)

These are all questions I encountered working on Noöscope.

Fortunately, I already understood from the start that building the ORI Observatory required a bit of reimagining. At that point, Freenet was already in my orbit.

### Freenet

Normally, every app you use runs through one company's computer. A chat room, a forum, a shared doc, everything. Your laptop or phone talks to that computer sitting somewhere in the world (a server). It holds your stuff, sets the rules, and owns the off switch.

Freenet is built so there is no single computer in the middle. Instead of reaching a middleman when you need to use a chat room or open a shared doc, your computer connects straight to other people's computers running Freenet. You and everyone else using the network run a small program on your own machines. Each of those machines, when connected, is called a [**peer**](#g-peer) (or **node**). Together, peers hold and pass around the shared public data directly, without a company or central owner sitting between them.

Without a company in the middle, two obvious questions come up: *who sets the rules?* and *where do your private things live?* Freenet splits those into two simple pieces:

- A [**contract**](#g-contract) is the shared, public part. It's a small open set of rules that travels with the data itself — defining what a shared space looks like (say, a chat room or a shared dataset) so everyone's computer agrees on updates without a referee. Every peer runs the exact same rules.
- A [**delegate**](#g-delegate) is your private helper. It never leaves your computer. It holds your personal keys and identity locally (on your own machine) and acts on your behalf (for instance, signing a message so others know it came from you) without ever handing your secrets out to the network or to any page you open.

You don't have to install anything just to see this working. You can test it right in your browser at [try.freenet.org](https://try.freenet.org) (with River, a group chat) — no install needed. The Freenet team runs this public doorway they call a [**gateway**](#g-gateway). A gateway is a peer someone else is hosting so your browser can step onto the network and try real apps right away. It feels closer to a server, though it works differently under the hood.

A **gateway** is fine for a quick peek, but you're borrowing someone else's peer. If everyone only ever enters through someone else's doorway, we are quietly back to depending on a central host. Running your own **peer** — on your laptop, or on a small machine you control — gives you your own front door. Your computer talks directly to other peers, keeps your own delegate and keys in your hands, and helps keep the shared spaces alive. That's the difference between visiting a shared network and actually helping hold it up.

A space nobody owns only stays real if regular people can join it. Before building anything on top of Freenet, here is how I actually set up and ran my own peer.

### Running your own peer

You do not need special hardware or a rented server to run a Freenet peer. Any normal Windows, Mac, or Linux computer connected to regular home internet works.

When you install Freenet, two quiet things happen:

1. A small background program (a **service**) runs on your computer and talks to other peers on the network — that is your **peer**, and it also keeps your private **delegates** locally.
2. It opens a private local address in your browser — `http://127.0.0.1:7509` — that **only your own computer** can reach. That address is your personal front door onto Freenet.

Pick your system below.

#### On Windows

1. Go to [freenet.org](https://freenet.org) (or the [Freenet releases page](https://github.com/freenet/freenet-core/releases)) and download the Windows installer.
2. Double-click the downloaded file to start the setup wizard.
3. **If Windows shows a blue "Windows protected your PC" warning:** click **More info**, then click **Run anyway**. *(Windows SmartScreen shows this for newer open-source software that isn't widely signed yet — always make sure you downloaded from `freenet.org` or the official GitHub repo.)*
4. Finish the wizard. Freenet will start running quietly in the background and place a small icon in your system tray (bottom-right of the taskbar).
5. Open your browser and visit `http://127.0.0.1:7509/` (or open it from the tray icon).

#### On macOS

1. Go to [freenet.org](https://freenet.org) (or the [Freenet releases page](https://github.com/freenet/freenet-core/releases)) and download the `.dmg` file.
2. Double-click the `.dmg` file and drag **Freenet** into your **Applications** folder.
3. Open **Freenet** from Applications (or Spotlight). A small rabbit icon appears in your top menu bar, and Freenet will start automatically whenever you log in.
4. **If macOS blocks it ("Apple cannot check it for malicious software" or "unidentified developer"):** right-click (or Control-click) **Freenet** in Applications and click **Open**, then **Open** again. On newer macOS versions, open **System Settings → Privacy & Security**, scroll to the bottom, and click **Open Anyway**.
5. Open your browser and visit `http://127.0.0.1:7509/`.

#### On Linux

If you don't use the terminal often, don't worry — this is a single line. Open your **Terminal** app, paste the line below, and press Enter:

```bash
curl -fsSL https://freenet.org/install.sh | sh
```

*(If you prefer to read a script before running it: run `curl -fsSL https://freenet.org/install.sh -o install.sh`, inspect `install.sh`, and then run `sh install.sh`.)*

This installs Freenet on your machine, sets it up to run quietly in the background, and starts your peer. Once it's installed, three built-in commands are worth knowing:

- `freenet service status` — check whether your peer is running
- `freenet service logs` — watch what your peer is doing live (`Ctrl+C` stops watching; your peer keeps running)
- `freenet service doctor` — built-in repair command if the background service ever gets stuck after an update

Then open your browser and visit `http://127.0.0.1:7509/`.

#### How to know it's actually connected

Running the program is step one; knowing your peer actually found other peers is step two. Give it a minute or two after first launch so it can reach out and connect.

1. **In your browser:** open `http://127.0.0.1:7509/`. You should see a green `Connected to … peers` status bar along with how many ring peers and contracts your machine is participating in:

![Freenet local peer connection status showing 14 connected peers and 75 hosted contracts](/assets/freenet-connection-status.webp)

Just below that is a live ring of the peers and contracts your machine is connected to:

![Your local Freenet peer connected to other peers and contracts on the network](/assets/freenet-network-peers.webp)

Scroll down on the same dashboard and you'll also see live Freenet apps you can try right away (like River Chat, Atlas, and Freenet Mail), along with a place to review or revoke any permissions you grant them:

![Freenet links and app permissions panel on the local dashboard](/assets/freenet-links-apps.webp)

2. **In the terminal (optional, for Linux / curious users):** `freenet service status` should show `Active: active (running)`, and `freenet service logs` should show lines like these:

```text
2026-12-18T14:30:07.513767Z  INFO connection_maintenance: freenet::ring: Successfully initiated connection acquisition active_connections=3
2026-12-18T14:30:07.513785Z  INFO connection_maintenance: freenet::ring: Successfully initiated connection acquisition active_connections=4
2026-12-18T14:30:07.513798Z  INFO connection_maintenance: freenet::ring: Successfully initiated connection acquisition active_connections=5
2026-12-18T14:30:07.513807Z  INFO connection_maintenance: freenet::ring: Successfully initiated connection acquisition active_connections=6
2026-12-18T14:30:07.513818Z  INFO connection_maintenance: freenet::ring: Successfully initiated connection acquisition active_connections=7
2026-12-18T14:30:07.513828Z  INFO connection_maintenance: freenet::ring: Successfully initiated connection acquisition active_connections=8
```

Look for `active_connections` climbing above zero — that's your green light that your peer has found other peers on the network and is actively connected to them.

*(If your peer runs locally but never connects to anyone: most home Wi-Fi routers work out of the box, but strict office/school Wi-Fi or a firewall blocking UDP traffic can stop peers from reaching each other. Trying from a normal home network or mobile hotspot is the quickest way to tell.)*

## What this unlocks

Once your peer is online, your computer isn't just reading the web through someone else's window anymore — it is holding a small piece of a shared network open. Setting up your peer is what all of this depends on: a shared network only stays real when people actually hold up their end of it.

If you got your node running, leave it up when you can, poke around the apps on your dashboard, and get a feel for how it moves.

Because now the bigger picture has ground to stand on. In Part 3, I'll lay out the design for **Noöscope on Freenet** — how every piece from this post fits into one loop: your local [collector](#g-collector) and [delegate](#g-delegate) gathering public discourse and stamping each piece with [provenance](#g-provenance), a shared Freenet [contract](#g-contract) merging everyone's captures into one public pool with no central server or off switch, and stateless [lenses](#g-lens) in your browser letting anyone inspect the shared picture and trace every item back to its source. 

This is what I'll be building over the winter. Enjoy the holiday season, folks — and remember not to live in a world you don't consciously participate in steering.

## Glossary

<span id="g-collector"></span>**Collector**: a small program that gathers public posts from a platform (like X or Substack) and saves them into one standard format.

<span id="g-lens"></span>**Lens**: a view or analysis over raw captured data — such as a semantic map of replies or word counts across essays — without owning or altering the underlying data.

<span id="g-shared-state"></span>**Shared state**: the common record every participant agrees on. In Noöscope, the raw captured discourse in one standard format; in Freenet, the public data synchronized across peers.

<span id="g-provenance"></span>**Provenance**: the verifiable trail showing where a piece of data came from, when it was captured, and who put it there, so any derived view can be traced back to its source.

<span id="g-peer"></span>**Peer (or node)**: a regular computer running Freenet, connected directly to other people's computers to hold and pass around shared public data without a central server.

<span id="g-contract"></span>**Contract**: the public, shared set of rules on Freenet that travels alongside an app's data and defines how updates from different peers merge together without a central referee.

<span id="g-delegate"></span>**Delegate**: a private local helper running only on your own computer. It holds your keys and identity and signs actions on your behalf without exposing your secrets to the network.

<span id="g-gateway"></span>**Gateway**: a public Freenet peer hosted by someone else (like `try.freenet.org`) that lets you test Freenet apps in your browser without installing a peer of your own first.

---
title: maximum authentication attempts exceeded for root
type: articulation
status: published
date: 2026-12-05
card: true
label: articulation
parent: root
depth: 1
domain: systems
tags:
  - linux
  - ssh
  - security
  - observability
children: []
connects: []
---

So, you got the message in the title as a log on your machine, nice, that's internet neighbours welcoming you to the internet. I got welcomed as well. I didn't know what it meant either: `error: maximum authentication attempts exceeded for root from {IP} port 53360 ssh2 [preauth]`

Maybe [Omar](https://omarshehata.me/)'s having trouble logging in. Omar's the only other person with access to this server, but, Nov 28 16:29:22? Shouldn't Omar be on his way back to the US from London? There's nothing important happening for Omar to have to log in at this time, on this day. Even if he needed to, he shouldn't be having troubles with it, he gave me the access I have...

I had different thoughts racing through my head.

The first thing I did was to ask the machine the number of SSH log lines tagged `[preauth]` since November 27, 2026, a day before the attempt I spotted myself.

```console
breexzed@server:~$ sudo journalctl -u ssh --since "2026-11-27" | grep -c preauth
4708
```

4708 log lines!!

```console
breexzed@server:~$ sudo sshd -T | grep -i maxauthtries
maxauthtries 6
```

One connection hit sshd's limit of 6 login tries and it didn't stop there. Another connection got opened, and the bot kept hammering, which is why the port kept changing every line:

```
Nov 28 16:29:19 server sshd[143397]: error: maximum authentication attempts exceeded for root from 118.32.101.175 port 48126 ssh2 [preauth]
Nov 28 16:29:22 server sshd[143399]: error: maximum authentication attempts exceeded for root from 118.32.101.175 port 53360 ssh2 [preauth]
Nov 28 16:29:29 server sshd[143401]: error: maximum authentication attempts exceeded for root from 118.32.101.175 port 57986 ssh2 [preauth]
```

They can't all be coming from one address. I looked at the top 5 IPv4 addresses trying to connect to the SSH service, ranking them by how many times they appeared in the logs:

```console
breexzed@server:~$ sudo journalctl -u ssh --since "2026-11-27" | grep -oE 'from [0-9.]+' | sort | uniq -c | sort -rn | head -5
330 from 107.150.7.169
122 from 2.57.122.164
113 from 195.178.110.26
 91 from 193.47.62.147
 64 from 2.57.121.25
```

I didn't know who these were. I checked to see what names they were targeting:

```console
breexzed@server:~$ sudo journalctl -u ssh --since "2026-11-27" | grep -oE 'user [a-z0-9]+' | sort | uniq -c | sort -rn | head -10
1565 user root
 911 user admin
 342 user user
 290 user debian
 248 user ubuntu
 191 user test
 106 user support
  88 user centos
  78 user blank
  73 user config
```

That's a lot of root and admin authentication attempts for a 2-person managed server. But if these failed, that means `root` authentication must be locked down... right?

```console
breexzed@server:~$ sudo sshd -T | grep -Ei 'passwordauthentication|permitrootlogin'
permitrootlogin yes
passwordauthentication no
```

Well, well, what do we have here.

It turned out `root` can log in over SSH, but only with a private key matching `/root/.ssh/authorized_keys`. Thank God whoever has been trying to access the server didn't have that key, all 750+ of them.

```console
breexzed@server:~$ sudo journalctl -u ssh --since "2026-11-27" | grep -oE 'from [0-9.]+' | sort -u | wc -l
755
```

But what if they did? What if either my key or Omar's had been stolen, does this mean the thief gets root directly? Off of one stolen key?

At this point, I suspected who the potential vector of attack could be but I had to check if there's someone else:

```console
breexzed@server:~$ sudo ssh-keygen -lf /root/.ssh/authorized_keys
256 SHA256:(redacted) breexzed@fedora (ED25519)
```

Yep. That's me. My key would've been the attack vector. For the past few days I'd been logging in directly as `root`. So what changed? Well, root came up 1565 times in my logs in three days. That's no small number. I'd been walking through a door that hundreds of strangers had been trying for days. I needed to get more fierce about security.

There's no doubt about it, logging in as `root` over SSH is one of the smoothest ways to access a server as a system administrator, but it's also one of the smoothest ways an attacker would gain access. They sure would love it.

When dealing with things like these as infra guys we have to be really careful, so I turned it off. I set `PermitRootLogin no`. Omar and I now log in as our own users and use `sudo`. A stolen key now gets a normal user, not root.

```console
breexzed@server:~$ sudo sshd -T | grep -i permitrootlogin
permitrootlogin no
```


Remember when I said I also got welcomed by "internet neighbours"? Well these strangers checking every door on the street to see which ones are unlocked are our not so friendly internet neighbours. It turns out that this is actually a real, studied phenomenon. 

In 2021, [researchers at Palo Alto Networks' Unit 42](https://unit42.paloaltonetworks.com/exposed-services-public-clouds/) set up 320 servers around the world that were deliberately easy to break into, and watched. 80% were broken into within 24 hours. All of them were broken into within a week. SSH was the most attacked: the average time to first break-in was about three hours.

[Researchers](https://researchr.org/publication/PangYBPP04) called this constant knocking (internet neighbours welcoming you) the "internet background radiation." And it has been going on for over twenty years. What's new is AI. In 2026, [AI models have been finding hundreds of serious security flaws](https://www.npr.org/2026/04/11/nx-s1-5778508/anthropic-project-glasswing-ai-cybersecurity-mythos-preview) in the software everything runs on, in major operating systems, faster than maintainers can patch them. Neighbours can now be more than dumb brittle scripts, they can also be adaptive. 

Having someone look after your infrastructure isn't only about deploys, restarts, updates and the usual "DevOps" stuff. Knowing who can get in, seeing what's happening, and finding out when something breaks before your users do. That's worth taking seriously, whether it's just you or a whole organization.

Up until today, I've logged into a server I help run directly as root, using one SSH key on my laptop. If that laptop had been stolen on my way to school, whoever opened it could have had full control of the server: the app, the data, everything. They could have quietly turned it into one more machine knocking on other people's doors, and nobody would have known. Now I'm the Infra guy here. I knew better. But I just hadn't looked. 

It took one config change to get the door closed. But finding it took an afternoon of looking.

Most people don't know where to look, or what they're looking for. But that's what I offer: I look, I tell you what I found in plain words, I fix it with you, and I leave you a runbook so you're never stuck depending on me. 

So if you've got `maximum authentication attempts exceeded for root` in your logs, you're not under attack. You're just on the internet. The question is whether you know which doors you've left open. If you'd like someone to check, here's how I work: [breexzed.me/offer](https://www.breexzed.me/offer/)
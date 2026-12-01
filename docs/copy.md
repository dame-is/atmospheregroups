# Copy deck: the marketing pages

The words on the site's marketing pages (everything but the docs), page by page and
section by section, in the order they show today. Taken from the code on 2026-11-18, for
planning the story and rewriting the copy.

**How this file works**

- Each `##` heading is a page. Each `###` heading under it is one section of that page, top
  to bottom.
- To move a section, move its whole block. To drop one, delete it, or put `[cut]` on its
  heading to park it where it is. Write new sections anywhere and put `[new]` on them.
- Other tags for a heading: `[keep]`, `[rewrite]`, `[move]`. The viewer shows tags as
  badges, so you can see a page's state at a glance.
- Lines in a `>` quote are notes, not copy: what the section shows, where its words live in
  the code, and anything you want to remember. Everything else is copy.
- `> Ground: sky` gives a section the color it sits on in the site (sky, field, signal,
  indoor, horizon for sky over field, or paper, the default). The viewer paints it.
- A section whose heading ends in `(shared)` shows the block of the same name under Shared.
- Copy is written `**Label:** text`. A list of items is `- **Title** text`. `→ /path/` at the
  end of a line is where it links.
- The site still reads its words from the files under "Lives in". Nothing here changes the
  site until a round of edits is carried back into those files.

## Home

**Address:** /

**Page title:** Atmospheric Groups

**Description:** Atmospheric Groups gives a group a home of its own on the atmosphere, so it keeps its name, members and roles in every app that supports the standard.

**Heading for screen readers:** Atmospheric Groups: groups out of someone else's app and onto the open network.

> Liftoff. The opening plays on its own, once, as one screen in two parts. After it the page scrolls a screen to a section, and the next three sections each play once as they come into view, with one made-up group, Overdue Book Club, acting each out as a cloud. Someone who has seen the opening before lands on the sky, with the box already gone.
> The home page has its own head (same links as every other page) and its ending stands in for the site's foot.
> Lives in: `src/components/directions/liftoff/Liftoff.tsx` sets the order. The description is `src/lib/site.ts`, and it's the whole site's default description too.

### Opening: boxed in

> Ground: indoor
> On screen: the word "Groups" shut in FriendCorp's box, with the groups out of sight. FriendCorp keeps making the box worse. Lines of small print come up in its floor and notices get stuck over it, faster each time, until the box bursts after about six and a half seconds. Pause and Next sit in the corner.
> Lives in: `src/components/directions/orbit/data.ts` (the first of CHAPTERS), `src/components/directions/breakout/copy.ts` (BOX), `src/components/directions/liftoff/copy.ts` (SMALL_PRINT, NOTICES)

**Headline:** Hanging out with your people online keeps getting more and more frustrating.

**Body:** The big tech platforms don't want you to leave, use other apps, or express yourself in your own unique way. They want you in their walled garden forever, doing things their way.

**On the lid:** FriendCorp · Overdue Book Club

**Inside the box:** Groups

**Small print that comes up, in order:**

- Photos may be used to train our models.
- Groups over 50 members need a Pro plan.
- Member lists can't be exported.
- Leaving deletes everything.

**Notices stuck on the box, in order:**

- Now with ads.
- Pay to reach your own members.
- Export removed.
- Terms changed.
- Messages are Pro only.

### Opening: set free

> Ground: sky
> On screen: the box has burst. The sky and the field open out from the horizon, and the groups rise out of where the box was as clouds, each in its own color with its name under it. It stays there. The corner now says Rewind.
> Lives in: `src/components/directions/orbit/data.ts` (the second of CHAPTERS); the groups are GROUPS in the same file
> The headline is also the line on the picture a shared link shows (Every page, "Search and link previews").

**Headline:** Owned and controlled by their people, not by their apps and platforms.

**Body:** With Atmospheric Groups, a group has its own account on an open network. Its data, membership, and roles are owned by the people in it.

**Names under the clouds:** Overdue Book Club · Matchbox Coffee · ATX Run Club · Maple St · Parents Night Out · Choir · Game Night · Synth Meetup · Swim Crew

> On a phone only the first name shows.

### No more starting over

> On screen: Overdue Book Club up close, hovering. Its cloud is three sheets, members at the back, roles in the middle and its account in front with a dot on it, and a dashed line round it is its rules. Beside it the four are named, and each name is a button. Pointing at one picks out its part of the cloud, and picking it opens a card: what it is, how it looks in the book club, and a link to the docs.
> Lives in: `src/components/directions/breakout/copy.ts` (ONCE); the cards are HOLDS in `src/components/directions/liftoff/copy.ts`

**Headline:** No more starting over.

**Body:** When you make an atmospheric group, it's built to last. The group gets an account of its own that's controlled by its people, not by a platform.

**Names beside the cloud, in order:** Members · Roles · Account · Rules

**Cards:**

- **Members** Who's in the group. Joining takes two records: the group writes one to let someone in, and they write one of their own to say they belong. Example: 214 members. Each of them joined once, and is a member in every app the club is in. Link: How membership works → /docs/membership/
- **Roles** Names for what people can do, like owner or moderator. A member can hold more than one, and can do whatever any of their roles allows. Example: Owner 2, Moderator 5, Member 214. Two owners, so the club never depends on one person's account. Link: How roles work → /docs/roles-and-access/
- **Account** The group has an account of its own on the network, with a handle and an ID that lasts, like a person's. It isn't kept inside any one app. Example: Overdue Book Club, @overduebooks.example. The same handle in every app that supports the standard. Link: How the account works → /docs/core-concepts/#the-group-is-an-account
- **Rules** Kept with the group's profile, where every app can read them. Each rule is a record of its own, so a moderator's label can point to the exact rule. Example: Spoilers go behind a warning. Be kind about other people's taste. You don't have to finish the book to come. Every app the club is in reads the same three. Link: How rules work → /docs/presence-and-discovery/#rules

### Surf the web, together

> Ground: sky
> On screen: the book club's cloud rides a band of app names that drifts along under it, with a line from the cloud down to the app beneath.
> Lives in: `src/components/directions/breakout/copy.ts` (SURF, BAND, SURF_NOTE)
> Noticed: "Same group, every app." further down makes the same point, with the apps shown working.

**Headline:** Surf the web, together.

**Body:** The same group shows up in every app that supports the standard. Reading app, calendar, photos, chat, your own site.

**On the band:** Reading app · Calendar · Photos · Chat · Your own site · Event signups

### Change hosts, keep everyone

> Ground: field
> On screen: two plots of ground, Host A and Host B, both made up. While the book club stands on Host A's plot, two notices go up on it. The cloud lifts off, leaves them behind and lands on Host B's.
> Lives in: `src/components/directions/liftoff/copy.ts` (MOVE)

**Headline:** Change hosts. Keep everyone.

**Body:** A host is the service that keeps a group online. A group can move to another one and take its members, roles and rules. Not every host supports moving yet.

**Hosts:** Host A, host-a.example · Host B, host-b.example

**Notices on Host A, in order:**

- Prices going up.
- Closing in March.

### Two ways to start

> Ground: horizon
> On screen: two big doors, sky over field. Pointing at one widens its name and shows its line (on a phone the line always shows). Under them, the docs and the button that copies the agent quick start.
> Lives in: `src/components/directions/breakout/copy.ts` (WAYS_TITLE, DOORS); the button's words are `src/components/prompt/words.ts`
> Noticed: the audience pages' doors give these two a different line each (Shared, "Other ways in"), so two versions of each are live.

**Headline:** Two ways to start.

**Doors:**

- **App makers** Add groups to your app without building membership from scratch. Plus, people can arrive into your app with their groups already set up. → /makers/
- **Community organizers** One list of members, roles and rules, whichever tools your volunteers use. → /organizers/

**On each door:** Read more →

**Buttons:** Read the docs → · Agent quick start

**Once copied:** Copied. Paste it into your AI app

### Same group, every app

> Ground: horizon
> On screen: the book club's cloud stays put in the sky while made-up apps take turns on the ground under it, a few seconds each, with a line from the cloud to wherever the app shows the group. A row of tabs picks an app, and there's Play and Pause.
> Lives in: `src/components/directions/liftoff/copy.ts` (EVERY); what's inside each app is drawn in `src/components/directions/liftoff/Every.tsx`

**Headline:** Same group, every app.

**Body:** The group is its own account on the network, so any app that supports the standard can show it. Each app draws it its own way. The members, their roles and the rules come along, and nobody has to join again.

**Apps, in order:**

- **Reading app** books.example. Overdue Book Club, 214 members · Meets Thursdays. Tabs: Reading, Bookshelf, Polls, Members. Reading for Thursday: Chapter nine to the end, 131 of 214 have finished. Vote for December's book: Piranesi, Braiding Sweetgrass, The Left Hand of Darkness.
- **Calendar** calendar.example. Hosting · 214 members. Thu 19 Nov, Book night, 7 pm · Room B, Oak Hill Library. 23 going. I'm going. Chapter nine to the end. Tea and biscuits, as usual. New readers welcome.
- **Chat** chat.example. Maya: See you Thursday at 7. Me: I'll bring snacks. Nia: Same room as last time? Message Overdue Book Club.
- **Photos** photos.example. Summer picnic · 38 photos · 214 members.

### Already working with groups

> On screen: a few projects, each one's picture standing on the horizon, with its name, kind and address under it. Which ones show is set in the projects list (`landing`).
> Lives in: `src/components/directions/liftoff/Built.tsx`; the projects are `src/content/projects.ts`
> Noticed: the projects come up three times near the end of this page: here, as stamps in the ending's last link, and that link itself.

**Headline:** Already working with groups.

**Body:** A few of the projects using the standard so far. The team picks what's shown here.

**Tiles:**

- **Grain** App · grain.social
- **opensocial.fyi** Group host · opensocial.fyi
- **atmosphere.online** Experiment · atmosphere.online

### Ending

> On screen: the name set across the page in outline, filling in from the ground up as it comes into view, the first line with sky and the second with field. The ways on under it.
> Lives in: `src/components/directions/breakout/Ending.tsx`
> Noticed: "A layout sketch. All copy is placeholder." is still live on the home page.

**Body:** Atmospheric Groups is a proposed open standard for groups on atproto. Read it and tell us what's missing.

**Big name:** Atmospheric Groups

**Links:**

- **Read the docs** The spec, how to build with it and every lexicon → /docs/
- **Agent quick start** A prompt to paste into any AI app
- **See what's been built** A stamp for each project on the home page → /projects/

**Once copied:** Copied. Now paste it into your AI app

**Foot line:** atmosphericgroups.org · A layout sketch. All copy is placeholder. · Back to the top ↑

## App makers

**Address:** /makers/

**Page title:** App makers

**Description:** The hero's body, below.

> The page is sky blue. It follows a made-up running app adding run clubs, with Austin Run Club drawn as a cloud. In the head's links as "App makers".
> Lives in: `src/content/audiences.ts` (the "makers" entry). The layout, and so the order of sections, is `src/components/audience/AudiencePage.tsx`, the same for all three audience pages.

### Hero

> Ground: sky
> On screen: the page in its door's color, the door's name across the top as wide as it goes, then the headline and body beside the group's cloud and its caption.

**Big word:** App makers

**Headline:** Your users already have groups. Let them bring them.

**Body:** Groups need membership, invites, roles and moderation, and every app that builds its own keeps its groups to itself. Atmospheric Groups defines them once, as atproto lexicons, so a running app can add run clubs without building a social network.

**Cloud caption:** Austin Run Club · 38 runners. Made up, to show how it works.

### Story

> On screen: four numbered steps.

**Headline:** Adding run clubs to a running app

**Body:** A made-up app, to show the usual pattern.

**Steps:**

- **Find the groups a runner is already in** When someone signs in, check which groups they belong to and offer those before asking them to make a new one.
- **Ask for the access you need** Sign in with OAuth and request a group permission set. People see a consent screen that names what you're asking for.
- **Write runs into the club's space** A club's weekly runs are records in a space only members can read. Any other app that reads that kind of record can show them too.
- **Keep members-only content members-only** Spaces decide who can read. They aren't encryption. When someone leaves a club, stop showing them its content.

### What you get

**Headline:** What you get

**Items:**

- **Groups that already exist** Start with the groups people are already in, not an empty screen.
- **Membership and roles, written down** Joining, invites, roles and permissions are in the standard, so you build to it instead of designing your own.
- **Lexicons you can read** Every record and method is a published schema.
- **Room to be different** Your app decides what a group looks like and does. The group itself stays the same everywhere.

### What comes along (shared)

> The same on all three audience pages. Its words are under Shared, at the end; change them there.

### Getting started

> On screen: a box for starting with an AI agent, then the steps, each a link to the page it names, then a note.
> Lives in: the steps and the note in `src/content/audiences.ts`; the agent box's line is the "makers" prompt's blurb in `src/content/prompts.ts`

**Headline:** Getting started

**Agent box:** Or start with an AI agent

**Agent box text:** Copy a prompt and paste it into the AI app you use. It points the agent at the build guide and every schema, then asks what you want to make.

**Agent box buttons:** Agent quick start · Read it first

**Steps:**

- **Learn the model** How a group, its spaces and its roles fit together, on one page. → /docs/core-concepts/
- **Build against it** Signing in, finding a person's groups, reading a space and writing records, with code. → /docs/build/
- **Already have an app?** What it takes to add groups to one that's running, with Grain as the example. → /docs/build/existing-app/
- **Browse the lexicons** One page per schema, made from the published records. → /reference/lexicons/
- **See what others have built** The projects directory has apps to learn from. → /projects/

**Note:** The standard is a proposal and builds on the atproto spaces alpha, so expect changes.

### Other ways in (shared)

> Only the community organizers' door shows here. The words are under Shared.

## Community organizers

**Address:** /organizers/

**Page title:** Community organizers

**Description:** The hero's body, below.

> The page is field green. It follows a made-up neighborhood café, Matchbox Coffee Shop, drawn as a cloud. In the head's links as "Organizers".
> Lives in: `src/content/audiences.ts` (the "organizers" entry); the layout is `src/components/audience/AudiencePage.tsx`

### Hero

> Ground: field

**Big word:** Community organizers

**Headline:** Run your community without renting it from a platform.

**Body:** Plenty of groups run on a chat server, a social page and a spreadsheet, each with its own member list. An atmospheric group keeps one list of members, roles and rules, and every app that supports the standard reads from it.

**Cloud caption:** Matchbox Coffee Shop · 312 regulars. Made up, to show how it works.

### Story

**Headline:** Matchbox Coffee Shop

**Body:** A made-up neighborhood café, to show how it works.

**Steps:**

- **Roles for owners, staff and regulars** The owners set the rules. Staff post the week's events and keep the board tidy. Regulars can RSVP and post.
- **A board for regulars only** The open mic sign-up, lost and found and book swaps live in a space only members can read. The public sees the café's profile and its rules.
- **One member list, several apps** An events app runs open mic night and a photo app holds the latte art contest. Someone joins once and they're in both.
- **Moving hosts** The group is an account like anyone's, so it isn't tied to the host it started on. Moving to another one, members and roles and all, is part of the design.

### What you get

**Headline:** What you get as an organizer

**Items:**

- **Choose how people join** Open to anyone, ask to join, or invite only.
- **Roles you define** Decide who can invite people, who moderates and who changes the group's settings.
- **Rules and reports in one place** Members report problems to the group, and moderators see every report together.
- **A group you can move** Change hosts without starting over. It's early, and the reference host is the first to do it.

### What comes along (shared)

> The same on all three audience pages. Its words are under Shared, at the end.

### Getting started

> Lives in: the steps and the note in `src/content/audiences.ts`; the agent box's line is the "organizers" prompt's blurb in `src/content/prompts.ts`

**Headline:** Getting started

**Agent box:** Or start with an AI agent

**Agent box text:** Copy a prompt and paste it into the AI app you use. It points the agent at roles, joining and moderation, then asks about your community and helps you plan the group.

**Agent box buttons:** Agent quick start · Read it first

**Steps:**

- **Choose where the group lives** Start it in an app that supports groups, or on a group host. The projects list has both. → /projects/
- **Set up roles first** Add a second admin and a recovery key before you invite anyone.
- **Bring your people in** Invite them by handle, or let them ask to join. They use the accounts they already have, like their Bluesky one.

**Note:** Atmospheric Groups is a proposal, and the tools for running a group are early. Some of them won't work yet.

### Other ways in (shared)

> Only the app makers' door shows here. The words are under Shared.

## Friends and family

**Address:** /friends/

**Page title:** Friends & family

**Description:** The hero's body, below.

> The page is signal mustard. It follows a made-up book club, Overdue Book Club, drawn as a cloud. It isn't in the head's links or on the home page; the foot links to it.
> Lives in: `src/content/audiences.ts` (the "friends" entry); the layout is `src/components/audience/AudiencePage.tsx`

### Hero

> Ground: signal

**Big word:** Friends and family

**Headline:** Keep your people together, whichever app you're in.

**Body:** Most group chats live inside one company's app. When that app adds ads or changes hands, the group starts over somewhere else. An atmospheric group has an account of its own, so who's in it carries on when you switch apps.

**Cloud caption:** Overdue Book Club · 214 members. Made up, to show how it works.

### Story

**Headline:** Overdue Book Club, nine years in

**Body:** A made-up book club, to show how it works.

**Steps:**

- **Maya starts the group in a reading app** She gives it a name and invites people by the handles they already use.
- **Everyone joins as themselves** Nia signs in with her Bluesky account. Priya uses the one she made for a photo app last year. Nobody needs a new profile.
- **They add a calendar app** It already knows the group. Thursday's meeting goes in a space only members can read.
- **The reading app changes** Maya opens a different one. The club, its members and who runs it are all there. Their old posts come along too if the new app reads the same kind of thing.

### What you get

**Headline:** What your group gets

**Items:**

- **A name of its own** The group has a handle that works in every app, the same way yours does.
- **Spaces for members only** Plans, chats and photos can stay inside the group, and the group decides who reads them. Members-only isn't the same as encrypted: the group's host can read them too.
- **A way out** If an app goes downhill, open another that supports groups. Nobody has to find everyone again.
- **No new accounts** Anyone with a Bluesky account can join, or with any other account on the atmosphere.

### What comes along (shared)

> The same on all three audience pages. Its words are under Shared, at the end.

### Getting started

> No agent box on this page.

**Headline:** Getting started

**Steps:**

- **Pick an app that supports groups** The projects directory lists the ones that work today. → /projects/
- **Start the group and invite people** Use the handles they already have.
- **Try a second app together** Your group will already be there.

**Note:** Atmospheric Groups is a proposal, and only a few apps support it so far.

### Other ways in (shared)

> Both the app makers' and the community organizers' doors show here. The words are under Shared.

## Projects

**Address:** /projects/

**Page title:** Projects

**Description:** Apps, group hosts and experiments that use Atmospheric Groups.

> The curated directory. Every entry is a placeholder until the team picks what to feature, and adding or dropping a project is the team's call, not a copy edit.
> Lives in: `src/app/(site)/projects/page.tsx`; the entries are `src/content/projects.ts`

### Header

**Headline:** Already using Atmospheric Groups

**Body:** Apps, group hosts and experiments that use the standard, as examples for anyone who wants to get involved. The team picks what's shown here.

### The list

> On screen: one ruled row to a project, its name widening as you point at it.

**Projects:**

- **Grain** App. Photo sharing on the atmosphere, with atmospheric groups. grain.social
- **opensocial.fyi** Group host. The reference host for atmospheric groups. Start a group and manage its members and roles. opensocial.fyi
- **atmosphere.online** Experiment. A playful home for groups. Invites arrive as discs, and each group gets a desktop of apps. atmosphere.online

### Under the list

**Note:** A draft list. These are placeholders until the team chooses what to feature.

**Body:** Building something with Atmospheric Groups? Say so on the community forum.

## Every page

> The head and the foot, on every page but the home page, which has its own head with the same links and its ending in place of the foot.
> Lives in: `src/components/site/Head.tsx`, `src/components/site/Foot.tsx`, `src/lib/nav.ts`; the name, the tagline and the line under the name in the foot are `src/lib/site.ts`

### Head

**Name and tagline:** Atmospheric Groups · An open standard

**Links:** App makers · Organizers · Docs · Projects

**Phone menu:** Home · App makers · Organizers · Docs · Projects · Agent quick start

### Foot

**About:** A proposed open standard for groups on atproto.

**Draft note:** A draft. The design and the words are still being written.

**Columns:**

- **Who it's for** App makers · Community organizers · Friends and family
- **The standard** Docs · Build an app · Lexicons · Status · The proposal on tangled
- **Around it** Projects · Community forum · atproto.com

**Works with groups:** Grain · opensocial.fyi · atmosphere.online · All projects →

**Big name:** Atmospheric Groups

**Bottom line:** atmosphericgroups.org · Back to the top ↑

### Search and link previews

> The share picture is drawn at build time from three lines kept elsewhere: the name, the headline of "Opening: set free" on the home page, and the line under the name in the foot. Change those and the picture changes with them.
> Lives in: `src/lib/share.ts`, `src/app/share.png/route.tsx`

**Title pattern:** Page title · Atmospheric Groups

**Site description:** Atmospheric Groups gives a group a home of its own on the atmosphere, so it keeps its name, members and roles in every app that supports the standard.

**Share picture:** Atmospheric Groups · Owned and controlled by their people, not by their apps and platforms. · A proposed open standard for groups on atproto.

## Not found

**Address:** any address with no page

> Lives in: `src/app/not-found.tsx`

### Page

> On screen: FriendCorp's box with its lid up and nothing in it, and a group out over it.

**Headline:** Nothing here.

**Body:** There's no page at this address. It may have moved when the docs came over from docs.opensocial.fyi.

**Buttons:** Back to the start · The docs

## Shared

> Blocks that show on more than one page. Change them here once.

### What comes along

> On the three audience pages, after "What you get".
> Lives in: TRAVELS in `src/content/audiences.ts`; the heading and line in `src/components/audience/AudiencePage.tsx`

**Headline:** What comes along

**Body:** When a group opens another app, some of it is there already and some of it isn't. The longer version. → /docs/what-travels/

**Items:**

- **Comes along on its own** The group's name and account, its profile and rules, who's in it and what roles they hold.
- **Follows when the next app reads the same kind of thing** Posts, photos, events and chat. Two calendar apps can share a calendar; a photo app won't show the forum.
- **Stays behind** Each app's own settings, and anything an app keeps to itself.

### Other ways in

> At the foot of each audience page, a door to each of the others. The home page's doors have lines of their own (Home, "Two ways to start").
> Lives in: each audience's `door` in `src/content/audiences.ts`

**Doors:**

- **App makers** Add groups to your app without building membership, roles and invites from scratch. People arrive with their groups. → /makers/
- **Community organizers** Cafés, clubs, volunteer groups and local organizations. Roles, rules and members-only spaces, in a group you can move to another host. → /organizers/
- **Friends & family** The book club, the family chat, the group that plans the yearly trip. Keep your people together when an app changes. → /friends/

### Agent quick start button

> The button that copies a prompt for someone to paste into their AI app: in the head's phone menu, on the home page, and in the audience pages' agent box. The prompts themselves are `src/content/prompts.ts`.
> Lives in: `src/components/prompt/words.ts`

**Button:** Agent quick start

**For screen readers:** Copy agent quick start

**Once copied:** Copied. Paste it into your AI app

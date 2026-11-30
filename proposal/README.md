# Atmosphere Groups

> **Status: beta.** The spec may still change. We'll try to avoid backwards-incompatible changes but don't promise to; any such change is at the discretion of the working group and implementers. Atmosphere Groups also builds on [atproto spaces](https://github.com/bluesky-social/proposals/tree/main/0016-permissioned-data), which is also in beta.

Atmosphere Groups is a specification for groups that share the same identity, presence, and data across multiple applications and modalities. Groups may also have a web presence of their own.

Because an Atmosphere group spans applications, those applications need a shared understanding of what a group is and how to interact with it. Atmosphere Groups provides that interface as a suite of lexicons, under the `org.atgrp` namespace, describing space types, record types, and methods.

The spec builds on [atproto spaces](https://github.com/bluesky-social/proposals/tree/main/0016-permissioned-data). The underlying protocol deliberately does not define application semantics. This spec adds the concepts needed to model groups, including membership, roles, group presence, and moderation.

The spec focuses on three areas:

- roles and access
- presence and discoverability
- moderation

## Design Posture

The standard defines the **interface between the group and the application**. In the same way that the atproto spaces protocol avoids describing application semantics, the group standard should avoid describing both group governance and application semantics. This is not to underrate their importance; if anything, it is to acknowledge just how important they are. By not standardizing them, we leave the freedom of implementation up to group stewards.

The standard should be as **minimal as possible**. Standards like this are hard to change. By making this as minimal as possible (but no more minimal), we give the best chance for experimentation, growth, and applicability across many different groups.

The standard should **target the 90% case.** Every group is different, and some have bespoke or idiosyncratic needs. Reflecting all of those needs in the standard will increase complexity for all implementers. Instead, we target the 90% case. *Most* groups should be able to be modeled directly on Atmosphere Groups. If a group needs something more complicated, it can still do whatever it wants, and then project its backend state onto the group standard.

## Read the spec

See [spec.md](spec.md) for the protocol model and the spaces, records, actions, and methods it defines.

The [Lexicon schemas](lexicons/org/atgrp/) define the corresponding wire formats, including space declarations, records, and XRPC methods.

## Governance

This spec was developed by the ecosystem through an informal working group organized on the [Atmosphere Community forum](https://discourse.atmosphere.community/c/wg/community-standards-wg/46). The domains (`atmospheregroups.org` and `atgrp.org`) are owned and operated by the [Atmosphere Co-op](https://atmosphere.coop/). This repository and the repository that holds the published Lexicons are currently operated by [Bluesky PBC](https://bsky.social/). The plan is to fully move governance of the specification to an [Atmosphere Co-op Circle](https://atmosphere.coop/updates/bootstrapping-self-governance).

## License

The spec text (this README and [spec.md](spec.md)) is licensed under [CC BY 4.0](LICENSE-CC-BY-4.0.txt). The Lexicon schemas, examples, and scripts are licensed under [MIT](LICENSE-MIT.txt). See [LICENSE.txt](LICENSE.txt) for details.

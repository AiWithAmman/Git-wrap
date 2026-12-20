# Git Wrap

**Your year on GitHub, square by square.**

Git Wrap turns anyone's public GitHub activity into a short, tappable story, in the spirit of a year-end music wrap. Type a username and watch the year play back: how much you shipped, your busiest day, your longest streak, your favourite day to code, your top languages and repos, and the kind of coder that makes you.

No sign-in, no setup. Just a username.

> Git Wrap is an unofficial fan project made for fun. It isn't made by, affiliated with or endorsed by GitHub.

**Try it: [git-wrap-two.vercel.app](https://git-wrap-two.vercel.app)**

<p align="center">
  <img src="docs/screenshots/total.png" width="200" alt="Total contributions drawn in pixel squares, with a skyline of weekly activity">
  <img src="docs/screenshots/months.png" width="200" alt="Twelve small month calendars, one square per day">
  <img src="docs/screenshots/streak.png" width="200" alt="Longest streak of 104 days, filled in one square per day">
  <img src="docs/screenshots/share-card.png" width="200" alt="The share card with total contributions, stats and buttons to download or share on LinkedIn">
</p>

## The story

Every wrap is a set of full-screen slides, drawn entirely from the same material as a GitHub contribution graph: small squares in five shades of green.

| Slide | What it shows |
|---|---|
| **Intro** | The year, drawn in squares, and who it belongs to |
| **Contributions** | Your total for the year in big pixel digits, with a skyline where each column is one week |
| **Month by month** | Twelve mini calendars with one square per day, and your biggest month called out |
| **Biggest day** | The single day you did the most, and how much |
| **Longest streak** | How many days in a row you kept going, filled in one square per day |
| **Favourite day** | Which weekday you code most, and how much of your work landed on weekends |
| **Top languages** | Your languages, ranked with bars of squares |
| **Top repos** | The repos you worked on most this year |
| **Personality** | The kind of coder your year says you are |
| **Share card** | Everything on one card, ready to post |

**Getting around:** tap the right side (or press →) for the next slide, tap the left side (or press ←) to go back, and hold (or press Space) to pause.

## Coder personalities

Your personality comes from the shape of your year, not just its size.

| Personality | You get it when |
|---|---|
| **The Machine** | You contributed on at least 70% of the days so far |
| **The Streak Keeper** | You kept a streak going for 30 days or more |
| **The Weekend Warrior** | At least 35% of your contributions landed on weekends |
| **The Sprinter** | One single day held a big share of your whole year |
| **The Powerhouse** | You passed 1,000 contributions |
| **The Drop-In** | You showed up on fewer than 15% of days, but made them count |
| **The Steady Shipper** | A reliable, consistent year |
| **The Hibernator** | A quiet year on the graph |

## Sharing

Every wrap has its own link, like `git-wrap-two.vercel.app/username`, so you can send someone straight to their year (or yours).

Git Wrap shows the current year, and keeps showing the previous one through January, while everyone's still sharing. To look back at another year, add it to the link: `git-wrap-two.vercel.app/username?year=2024`.

On the last slide you can:

- **Download image**: save the share card as a high-resolution PNG
- **Share on LinkedIn**: open a new LinkedIn post, already written with your stats and a link back to your wrap, ready to edit. Attach the downloaded image to make it stand out.
- **Copy link**: copy your wrap's link to paste anywhere

## Where the numbers come from

Git Wrap only uses what GitHub already shows publicly on a profile:

- **Contributions, streaks, busiest days and months** come from the public contribution graph on the user's profile, the same green squares anyone can see.
- **Repos, languages and stars** come from GitHub's public API.

That means:

- **Private activity** only counts if the user has turned on "Include private contributions on my profile" in their GitHub settings, and even then it shows as anonymous counts.
- **Languages** are based on the main language of each repo worked on this year, not on lines of code written.
- **Top repos** are the user's own public repos they pushed to this year, ranked by stars.
- **Numbers refresh about once an hour**, so very recent activity may take a little while to appear.

## Privacy

There's no account and no sign-in. Git Wrap reads only public data, stores nothing about you, and doesn't track who looks up whom. Wraps are cached briefly so pages load fast, then forgotten.

## Built with

- [Next.js](https://nextjs.org) and React
- [html-to-image](https://github.com/bubkoo/html-to-image) for the downloadable share card
- [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque) and [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono)
- Hosted on [Vercel](https://vercel.com)

To keep it fast for everyone, the hosted site uses a GitHub token, with no special permissions, set as the `GITHUB_TOKEN` environment variable. It only raises GitHub's rate limit and doesn't give the site access to anything private.

## Disclaimer

Git Wrap is an independent, unofficial project built for fun. It isn't made by GitHub, isn't affiliated with or endorsed by GitHub, Inc., and isn't an official GitHub product or feature.

It only shows information that's already public on GitHub, and it follows GitHub's API terms and rate limits. "GitHub" is a trademark of GitHub, Inc., used here only to describe where the data comes from. Git Wrap doesn't use GitHub's logos or branding.

If you'd rather your profile didn't appear, or anything here looks wrong, please open an issue.

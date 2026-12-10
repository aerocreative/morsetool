# Morse Tree for iPhone and iPad

The same trainer and practice page as the website, packed into a native app. It works offline, gives a haptic tap on every dot and dash, and opens outside links in Safari. The app reads the website's files when it builds, so changes to the site show up in the next app build.

Every push that touches the app or the site is compiled on GitHub's Macs (the "iOS build" job under the Actions tab), which also runs it in an iPhone simulator and saves a screenshot.

## What you need

- A Mac with Xcode (free from the Mac App Store). A rented cloud Mac works too.
- An Apple Developer Program membership, $99 a year, to put the app on the App Store. You can test on your own iPhone with a free Apple ID before that.

## Build it on a Mac

1. Install Homebrew from https://brew.sh, then run `brew install xcodegen`.
2. Clone this repository, open Terminal in the `ios` folder and run `xcodegen generate`.
3. Open `MorseTree.xcodeproj`.
4. Click the MorseTree project, then Signing & Capabilities, and pick your team.
5. If Xcode says the bundle ID is taken, change `net.aerocreative.morsetree` to something else you own, in both Xcode and `project.yml`.
6. Plug in your iPhone, pick it at the top of the window and press Run.

## Publish to the App Store

1. In App Store Connect (https://appstoreconnect.apple.com), add a new app with the same bundle ID.
2. In Xcode choose Any iOS Device, then Product, then Archive, then Distribute App and App Store Connect.
3. Fill in the listing with the text below, add screenshots from the simulator (iPhone 6.9 inch and iPad 13 inch sizes are required), and submit for review.

Apple sometimes turns down apps that look like a website in a wrapper (guideline 4.2). This one runs fully offline, has native haptics and doesn't load anything from the web, which is the usual answer. If review still pushes back, the note in "Review notes" below is the place to explain it.

## App Store listing

- Name: Morse Tree
- Subtitle: Learn Morse code with a tree
- Category: Education
- Age rating: 4+
- Price: Free
- Privacy policy URL: https://aerocreative.github.io/morsetool/privacy.html
- Support URL: https://github.com/aerocreative/morsetool/issues
- App privacy: Data Not Collected
- Keywords: morse,morse code,cw,ham radio,telegraph,learn,trainer,practice,alphabet,code

Description:

> Learn Morse code on a letter tree that lights up as you key.
>
> Hold the key: a short press is a dot and lights green, a long press is a dash and lights red. Follow the path from the antenna and you land on the letter. Tap any letter to hear its code.
>
> The practice page gives you common English words to key one letter at a time, with an accuracy score. Hide the tree when you're ready to key from memory.
>
> Works offline. No ads, no account, nothing collected. If holding a key is hard, tap separate dot and dash buttons instead, and end letters when you're ready.

Review notes:

> The app works fully offline. All pages ship inside the app and nothing is loaded from the internet. Native features: haptic feedback on every dot and dash through the Taptic Engine, and outside links open in Safari.

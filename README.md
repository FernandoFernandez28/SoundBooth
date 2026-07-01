# Sound Booth FX

<!-- this is a comment! -->

Welcome to Sound Booth FX!

This is a collaborative Digital Audio Workstation (DAW) that allows multiple musicians join a session and edit/add tracks in realtime. Their work can be seen coming together on the TV, while they work on their tracks on their phones, giving them access to tools, such as editing, effects and rearrangement.

## Quickstart

After reading [requirements](#requirements) - to get started, just...

```sh
npm install
```

then...

```sh
npm run dev
```

## Requirements

Before attempting to run the app locally, we recommend installing the following:

### Android

- Android Studio
<!-- add more Android dependencies here if needed... -->

### iOS

- XCode
- XCode iPhone Simulator
<!-- add more iOS dependencies here if needed... -->

## Using Sound Booth FX

A little about Sound Booth FX's features, and how to use them.

<!--

Other sections you might want to include:

### Serving locally

Explain to visitors how to spin up the app after cloning it.

This should always be *as simple as possible* - ideally just tell the user to make sure they have done an `npm install` and then to do `npm run dev` and roughly what the dev server URL _might_ look like.

Keeping this command as simple/intuitive as possible is a very important contract for yourself and the future maintainability of the project :)

### Running the tests

Explain what command(s) to issue to run the unit tests/integrations tests/E2E tests - if/when you have some!

### Project structure

Highly optional - Consider explaining, as simply as possible, what are the responsibilities of each of your workspaces, so that visitors may have a point of reference for navigating your codebase with. Only a small project at the moment, but still perhaps worth taking a moment to document now.

*Generally, always remember: when you help people understand your repo, they are more likely to help you in turn, with bug fixes etc.*

 -->

## Known Issues / Troubleshooting

When running Sound Booth FX locally with the latest changes from our `dev` branch, <!-- where is your dev branch??? :D -->you may experience a small number of known issues, such as...

<!-- provide a *small* list of known issues, *and* their known workarounds, here! people won't generally mind applying a small fix here or there locally if the instructions are clear; *much* worse is to leave users to figure out the issues for themselves!!! ;) -->

### Java / Gradle version deprecation error issues

SDKMAN (closest thing to nvm for Java)

This is the most popular “Java version manager” in the JVM world.

```sh
# 1. Install SDKMAN
curl -s "https://get.sdkman.io" | bash
```

```sh
# 2. Then restart your shell or run:
source "$HOME/.sdkman/bin/sdkman-init.sh"
```

```sh
# 3. Verify:
sdk version
```

```sh
# 4. Install JDK 17 (Temurin recommended: stable, widely used)
sdk install java 17.0.10-tem
```

```sh
# 5. Activate Java 17 globally:
sdk default java 17.0.10-tem
```

```sh
# 5. Activate Java 17 per-shell;
sdk use java 17.0.10-tem
```

```sh
# 6. Verify:
java -version
```

You should now see *Java 17*.

### cocoapods installation issues

If you are _not_ using homebrew to manage system dependencies, then you will likely encounter issues with Ruby's Cocoapods package manager when attempting to build for iOS.

The issue relates to the system installation of Ruby being outdated; attempting to update the system iunstallation might be successful, but in many cases, is simply not possible.

As a workaround _when not using homebrew_, you can use `rbenv` to actually build the dependencies from source:

```sh
# 1. CLTs
xcode-select --install

# 2. rbenv
git clone https://github.com/rbenv/rbenv.git ~/.rbenv
cd ~/.rbenv && src/configure && make -C src

# 3. ruby-build
git clone https://github.com/rbenv/ruby-build.git ~/.rbenv/plugins/ruby-build

# 4. shell setup
echo 'export PATH="$HOME/.rbenv/bin:$PATH"' >> ~/.zshrc
echo 'eval "$(rbenv init - zsh)"' >> ~/.zshrc
source ~/.zshrc

# 5. Ruby
rbenv install 3.3.6
rbenv global 3.3.6

# 6. CocoaPods
gem install cocoapods
```

When re-opening the project, if you find that the `npm run dev` command still fails due to the Cocoapods install, you _probably_ simply need to repeat the following lines from the above (or set them as shell variables in your shell profile):

```ts
export PATH="$HOME/.rbenv/bin:$PATH"
```

```ts
eval "$(rbenv init - zsh)"
```

```ts
rbenv global 3.3.6
```

If, after _all_ of the above, the `npm run dev` command is _still_ failing, you might have more lukc by doing the following _once_ before continuing to run the documented commands as normal:

```sh
cd apps/mobile

npm run dev

cd ../..
```

## Further Reading

<!-- I recommend you either delete *all* the other README files in this repository, or (better) you cut/paste their content into *this* README, and adapt everything to fit your context! -->

<!-- Can be useful to add links/references here; visitors who have bug fixes/contributions in mind will appreciate some resources to get started with... -->

## EXPO

##  Development Build

### Android

Run:

`npm run build:mobile:dev:android`

Once the build is installed on your device/emulator, start the development server:

`npm run dev:development`


### iOS

> Requires Apple Developer account access

#### 1. Register your device

Before building, your iPhone must be registered:

`npm run device:register:ios`

Follow the prompts to log in and add your device.

#### 2. Create development build

`npm run build:mobile:dev:ios`

#### 3. Run the app

Install the build via the provided link/QR code, then run:

`npm run dev:development`


##  Preview Build

Preview builds are used for sharing with QA or stakeholders.

### Android

`npm run build:mobile:preview:android`

### iOS

`npm run build:mobile:preview:ios`

> All devices must be registered (see iOS device step above)

## Production Build

Production builds are intended for app store submission.

### Android

`npm run build:mobile:prod:android`

---

### iOS

`npm run build:mobile:prod:ios`

> Requires Apple Developer account and proper provisioning setup

## Build Output

After each build completes:

* Expo will provide a **QR code** and **download link**
* You can also view builds in the Expo dashboard

### Mobile Prebuild

The following command is recommended to run when stuff doesn't seem to work
including changes or added packages

It rebuild the native modules

`npm run mobile:prebuild`

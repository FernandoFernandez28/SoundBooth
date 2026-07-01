# [#386]: [iOS] Fix incorrect Header height for iOS devices

## Description

- apps/mobile: Remove unused container
- apps/mobile: Remove unused container styles
- apps/mobile: cleanup imports
- apps/mobile: update tests and snapshots
- docs: update screenshots and design previews

## Type of change

- **Bug fix** (fixes an issue)

## How Has This Been Tested?

- iOS Simulator v17
- iPhone 18 device

## Instructions

- Launch the app locally in XCode iOS simulator
- Navigate to main session page
- Observe empty space from Header area has been removed
- Main layout now has more space and is more comfortable to use

## Visual results for iPhone simulator 17:

(video and/or screenshot evidence of the issue goes here)

## Implemented Feature/Fix different from User Story?

Designs suggest iOS should have a margin of 24px at all times. I went down to 18px to allow one more row of clip items to show without cropping/scrolling (design team to approve changes)

### Areas of the app impacted

- main session page
- scrolling up and down in outer scroll container of main session page
- accessing system menu from nav bar without impacting app

## Checklist

- [x] I have performed a self-review of my own code
- [x] I have commented my code, particularly in hard-to-understand areas
- [x] I have provided screenshots or recordings of results

/label ~"MR::1. Ready for review"
/label ~"Type::Bug"
/label ~"Device::Mobile"
/label ~"Mobile::iOS"
/label ~"Status:: 1. Review"

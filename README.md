# Mema Community for Windows

Build your guest list, search by event or guest and mark arrivals at the door.

[Download the x64 installer](https://github.com/OzRazak/mema-windows-community/releases/download/v0.1.0/mema-community-0.1.0-x64-setup.exe) · [Releases and checksums](https://github.com/OzRazak/mema-windows-community/releases) · [Auxo Suite](https://suite.auxodigital.africa/)

## Using this edition

Open Mema Community from Start. Local entries use the current Windows profile’s WebView2 storage. They stay separate from your online account. This storage is unencrypted and clearing app data can remove it. Keep a separate copy of anything important. Use a private profile and avoid storing sensitive records here.

Choose **Online workspace** to open the hosted service, or **Open in browser** for your usual browser and sign-in session. The hosted service requires an internet connection and may require an account or a subscription. It does not receive the local list from this app.

## Install and build

Windows 10 or 11 x64 with WebView2. The installer is per-user and does not have an Authenticode signature. Check the release checksum with PowerShell before installation.

    Get-FileHash .\mema-community-0.1.0-x64-setup.exe -Algorithm SHA256

To build locally install Rust stable for MSVC, Visual Studio C++ Build Tools with the Windows SDK, WebView2 and Node.js. From the repository root run

    npx @tauri-apps/cli@2 build --bundles nsis

Find the installer under `src-tauri/target/release/bundle/nsis`. No product credentials, API keys or private repositories are required.

## Scope and licence

The original desktop source in this repository is MIT licensed. Auxo names, icons and artwork are reserved for the official builds. Replace them when distributing a fork. Third-party dependencies retain their respective licences. The separate hosted platform and its backend are outside this repository. Report reproducible issues here using sample data only.

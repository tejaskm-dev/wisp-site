export type Id = 'looks' | 'packs' | 'worlds' | 'skins' | 'friends' | 'servers' | 'sync'
type Stop = { art: string; h: string; p: string; label?: string; next?: boolean }
export type Place = { id: Id; name: string; line: string; bg: string; who: string; title: string; text: string; stops: Stop[]; know: string[] }

export const PLACES: Place[] = [
  { id: 'looks', name: 'Looks', line: 'Four ways for Wisp to look.', bg: 'look-wisp', who: 'ghost-look-front', title: 'Pick your evening', text: 'The same Wisp, drawn four ways. Switch in Settings whenever you feel like it.', stops: [], know: ['Every look opens with its own short animation. You can shorten it or turn it off.', 'If your computer asks for less movement, Wisp keeps still.'] },
  { id: 'packs', name: 'Packs', line: 'Mods and modpacks, sorted.', bg: 'storehouse', who: 'ghost-leaning', title: 'The storehouse', text: 'Modpacks, mods, shaders, resource packs, data packs and worlds, all from one search box.', stops: [
    { art: 'crate-bench', h: 'One crate each', p: 'A modpack goes in as its own instance, with its own mods and worlds. Break one, and the rest never notice.' },
    { art: 't-gears', h: 'It brings what it needs', p: 'Add a mod and Wisp picks the newest version that fits, then fetches anything that mod depends on.' },
    { art: 'step-shield', h: 'Mended before you play', p: 'Before each launch Wisp looks for missing, doubled or mismatched mods and fixes what it safely can. Every fix is written down, with an Undo.' },
    { art: 't-book', h: 'Change your mind', p: 'Turn a mod off, choose another version, update one or all of them. If you remove one, you can put it back.' },
    { art: 't-map', h: 'Take it with you', p: 'Save an instance as a modpack file and open it anywhere that reads .mrpack.' }],
    know: ['Works with Vanilla, Fabric, Quilt, Forge and NeoForge.', 'Any Minecraft version Mojang lists, snapshots and old betas too.', 'Big modpacks get more memory without you asking.'] },
  { id: 'worlds', name: 'Worlds', line: 'Every evening, kept safe.', bg: 'garden', who: 'ghost-happy', title: 'Go back to Tuesday', text: 'Wisp keeps a copy of each world you played, every time you stop. Pull a plaque to try it.', stops: [
    { art: 'plaque', label: 'Tuesday evening', h: 'A copy after every session', p: 'Only the parts you changed are stored again, so a long history stays small.' },
    { art: 't-compass', h: 'Going back is safe', p: 'Before an old evening returns, today is saved too. Nothing is lost by looking.' },
    { art: 't-book', h: 'A journal that writes itself', p: 'Which worlds, how long, which mods came and went. When you close the game you can leave yourself a note for next time.' },
    { art: 't-tree', h: 'All your worlds on one shelf', p: 'Every world from every instance, with its picture and the time you have spent there. Your screenshots are filed by world too.' }],
    know: ['Drop a world zip on the window to bring it in.', 'Any world can be saved out as a zip.', 'Opening straight into a world works from Minecraft 1.20.'] },
  { id: 'skins', name: 'Skins', line: 'Paint one, in layers.', bg: 'room', who: 'ghost-brush', title: 'The dressing room', text: 'Paint a skin on the model itself and watch it turn.', stops: [
    { art: 'ghost-brush', h: 'Paint right on it', p: 'Pencil, eraser, fill, mirror and undo, on the 3D model or on the flat picture.' },
    { art: 'outfit-robe', h: 'Layers, like a paint program', p: 'Start from ready-made ones for shading, outlines and clothes in your colour, then make them yours.' },
    { art: 'ghost-happy', h: 'Then show it off', p: 'Five emotes, a turntable, and a free camera that gets close to every pixel.' },
    { art: 'outfit-cloak', h: 'Hats, capes and extras', p: 'Pieces you can wear over any skin without repainting it.', next: true }],
    know: ['Bring in a PNG, or fetch a player’s current skin by name.', 'Wearing your skin in the game needs Microsoft sign-in, which is waiting for approval.'] },
  { id: 'friends', name: 'Friends', line: 'A seat by the fire.', bg: 'clearing', who: 'sit-hat', title: 'Sit down, stay a while', text: 'See who is around and gather a party. It stays off until you turn it on.', stops: [
    { art: 'plaque', label: '7KQM-2XRD-9FTW', h: 'Add someone with a code', p: 'You each have a friend code. Share yours, and nothing happens until the other person says yes.' },
    { art: 'log-cushion', h: 'Gather a party', p: 'Invite the people you play with and see what everyone is up to.' },
    { art: 'ghost-tea', h: 'Talk before you play', p: 'Chat with one friend or the whole party, right in Wisp.', next: true },
    { art: 'host-wave', h: 'Walk into their server', p: 'When a friend is hosting, Join appears under their name. Wisp gathers the same mods and takes you in.', next: true }],
    know: ['Messages are encrypted end to end.', 'They travel through public Nostr relays. Wisp runs no server that could read them.'] },
  { id: 'servers', name: 'Servers', line: 'Host one at home.', bg: 'tea-front', who: 'host-wave', title: 'Open your own tea house', text: 'Your computer runs the server. Friends come in with a short code.', stops: [
    { art: 'crate-bench', h: 'Start from a pack you have', p: 'Wisp copies over what the server needs and leaves out the mods that only run in the game.', next: true },
    { art: 'plaque', label: 'WISP-4K7D-M2QX', h: 'One code opens the door', p: 'Friends with Wisp type it in and get the right mods on the way. No typing addresses.', next: true },
    { art: 'lantern-squat', h: 'You keep the keys', p: 'Who is on, who is allowed, who helps you run it, how much memory it gets, and a live console.', next: true },
    { art: 'step-folder', h: 'The world is copied when it stops', p: 'The same copies your own worlds get, so a bad evening can be undone.', next: true }],
    know: ['Your computer has to stay on while people play.', 'Some routers will not let friends in directly. Then Wisp helps you set up a free address with playit.gg.', 'Vanilla, Paper, Purpur, Folia, Spigot, Fabric, Quilt, Forge and NeoForge.', 'You need to agree to the Minecraft EULA first.'] },
  { id: 'sync', name: 'Sync', line: 'Leave here, arrive there.', bg: 'sky', who: 'crate-boat', title: 'Carry it across', text: 'Stop on one computer and carry on at the other, through a cloud folder you already have.', stops: [
    { art: 'step-folder', h: 'Use the folder you have', p: 'iCloud Drive, OneDrive, Google Drive, Dropbox, Syncthing or any shared folder. There is no Wisp account to make.' },
    { art: 'crate-boat', h: 'It moves by itself', p: 'The newest copy comes down before you play. Your changes go up when you close the game.' },
    { art: 't-compass', h: 'Two versions never get mixed', p: 'If a world changed in both places, Wisp keeps the one you played last and saves the other as a copy.' },
    { art: 'step-window', h: 'Each screen stays its own', p: 'Keybinds, options and server lists travel. Graphics and window settings stay with the computer they suit.' }],
    know: ['Sync is still young. Keep a backup of any world you would hate to lose.', 'Mods download again on the other computer instead of filling your cloud.'] },
]
export const place = (id: string) => PLACES.find((p) => p.id === id)!

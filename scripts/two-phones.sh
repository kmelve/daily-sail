# Two phones and the server, all on this computer. Needs jsdom and @napi-rs/canvas in the folder LAB.
cd "$(dirname "$0")/.."; W=$PWD; node scripts/build-web.mjs; node node_modules/eve/bin/eve.js build >/dev/null 2>&1; D=$(mktemp -d); O=http://localhost:3517
export APP_ORIGIN=$O LOCAL_STORE=$D/store NODE_NO_WARNINGS=1 EVE_PORT=3518
eval $(node --import tsx -e 'import("./agent/lib/config.ts").then(m=>{const h=(m.hashCode??m.default.hashCode);console.log("export CREW_CODE_KNUT=\x27"+h("KNUTCODE1111")+"\x27 CREW_CODE_OLGA=\x27"+h("OLGACODE2222")+"\x27")})')
NODE_OPTIONS="--import $W/tools/fake-push.mjs" PUSHED=$D/pushed PORT=3518 node_modules/.bin/eve start --port 3518 >$D/eve.log 2>&1 & A=$!; PORT=3517 node scripts/local.mjs >$D/web.log 2>&1 & B=$!
for i in $(seq 60); do curl -sf --noproxy localhost $O/api/me >/dev/null && break; sleep .25; done
P="timeout 40 node $W/tools/phone.mjs $O"; export WEB=$W/web
echo "1 Knut, no code yet";   $P $D/k.json did:knut,lines,queue,join:WRONGCODE,join:knut-code-1111,swap
echo "2 same code again";     $P $D/x.json join:knutcode1111
echo "3 Olga joins";          $P $D/o.json join:OLGACODE2222
echo "4 Olga reopens";        $P $D/o.json lines,more
echo "5 Olga's second phone, in Safari"; SAFARI=1 $P $D/p.json here,joinfrom:$D/o.json
echo "6 it reopens in Safari"; SAFARI=1 $P $D/p.json lines
echo "7 Olga offline";        $P $D/o.json offline,did,lines,queue,more
echo "8 Olga back online";    $P $D/o.json offline,online,wait:900,lines,queue
echo "9 Olga uses Knut's phone, then Knut again: Knut's entry still gets through"; $P $D/k.json who:olga,did,queue,lines,who:knut,did,did,wait:600,queue,lines
echo "10 Knut's phone forgets the sign-in"; $P $D/k.json out,did,lines,queue
echo "11 Knut reopens";       $P $D/k.json lines,leave
echo "12 reminder: no code yet";    $P $D/n.json reminder,remind:8
echo "13 Olga turns it on, tries it, changes the hour"; $P $D/o.json remind:18,test,hour:23
echo "14 Olga reopens, and turns it off"; $P $D/o.json reminder,off
echo "15 a phone that says no";      PUSH=no $P $D/p.json remind:8
echo "16 on again, then signed out"; PUSH=yes $P $D/o.json remind:7,leave,reminder
echo "what the push service got:"; cat $D/pushed; echo "what the server still knows:"; node -e 'const z=require("zlib"),d=JSON.parse(z.gunzipSync(require("fs").readFileSync(process.argv[1])));console.log(Object.keys(d.phones).length,"phones")' $D/store/reminders
kill $A $B; tail -3 $D/eve.log

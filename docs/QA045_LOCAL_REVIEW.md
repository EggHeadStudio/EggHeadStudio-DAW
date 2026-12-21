# QA-04.5: paikallinen tarkistus ja julkaisu

Lopullinen build ja rajattu omistajatestauksen suositus: QA-04_REPORT.md.
QA-05:tta ei aloiteta automaattisesti. Agentti ei tee commitia, pushia tai deployta.

## Paikallinen rakennettu sovellus

```powershell
npm.cmd run build
python -m http.server 8765 --directory dist --bind 127.0.0.1
```

Avaa http://127.0.0.1:8765 uudessa testiprofiilissa. Palvelin pysahtyy Ctrl+C:lla.
Kayta uutta testiprojektia. Tarkista raportin koko build-tunniste version.jsonista.
Kokeile ensin Studio / Raw kuulokkeilla, sitten mikrofonin Smart Loop: Record,
Finish, 1/2/4/1 tahdin pituudet, alkuperaisen/Smart-version esikuuntelu, Undo/Redo,
Arrangement-siirto ja EHS. Aaltomuodon paivitys odottaa soiton/aanityksen paattymista.
Speaker on kokeellinen selaimen AEC, ja rytmianalyysi ei viela korjaa aanen rytmia.

## Toistettava regressio

```powershell
npm.cmd test
$env:EHS_QA045_RUN='owner-'+(Get-Date -Format yyyyMMdd-HHmmss)
node scripts/run-qa045-final.mjs
```

Selainajot kayttavat erillisia valiaikaisia profiileja ja synteettista mikrofonia.
Ajuri pysahtyy toiminnalliseen virheeseen. Tunnettu WebKit-audiokyvykkyysraja
sailyttaa kyseisen portin ei-nolla-paluuarvon; se ei ole kaikkien selainten hyvaksynnan merkki.
PWA-koe ajetaan erikseen muiden kontekstien sulkeuduttua ajurin lopussa.

## Git omistajan tarkistuksen jalkeen

```powershell
git --no-pager status --short
git --no-pager diff --check
git --no-pager diff --stat
git add -- src scripts tests docs IDEA.md README.md PROJECT_STATUS.md DESIGN_SYSTEM.md QA-04_REPORT.md UI_UX_AUDIT_BACKLOG.md LOOP_STUDIO_SPEC.md LOOP_STUDIO_GUIDE.md EHS_FORMAT_SPEC.md PWA_ARCHITECTURE.md QA-05_DEVICE_ACCEPTANCE.md
git add -- artifacts/qa04/qa045
git --no-pager diff --cached --stat
git commit -m "QA-04.5 audio reliability, Smart microphone loops and shared editing"
git push
```

Tarkista staging-lista ja sisallytettavat todisteet ennen commitia. Nama ovat
omistajalle annettavat komennot; niita ei ole suoritettu agentin toimesta.
`--no-pager` estaa Gitin (END)-selausnakyman. Deploy on erillinen omistajan paatos.

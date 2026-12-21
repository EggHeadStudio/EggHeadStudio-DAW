# QA-05: omistajan laitetestiohje

**Valmisteltu tarkistuslista. QA-05:tä ei ole aloitettu.** Käytä omistajan
hyväksymää kandidaattia. Nykyinen build ja avoimet portit: QA-04_REPORT.md.
Älä tyhjennä olemassa olevan tuotantoprofiilin sivustotietoja.

## Kirjaa jokaisesta ajosta

Päivä, testaaja, laite, käyttöjärjestelmä, selainversio, selaimen/PWA:n tila,
Project > About EggHeadStudio -näkymän build-tunniste ja raportin koko build ID, kuulokkeet/äänilaite
sekä läpäisy tai tarkka virhe. About-näkymä näyttää tunnisteen alun; koko tunniste on HTML-metatiedoissa.
Säilytä kuvakaappaukset, EHS ja WAV/MP3. Testaa erikseen iPhone/Safari/PWA,
Android/Chrome/PWA ja Windows/Edge/PWA. Aiemmat laitehavainnot säilyvät tiedostossa
MOBILE_PHYSICAL_DEVICE_TEST_CHECKLIST.md.

## Yksi käytännön tuotantokierros kullakin laitteella

1. Avaa hyväksytty HTTPS-osoite. Vertaa alatunnisteen buildia raporttiin. Asenna
   iPhonessa Jaa → Lisää Koti-valikkoon, Androidissa/Edgessä selaimen Asenna-toiminto.
   Avaa asennettu sovellus. Tarkista logo, navigointi ja projektivalikko.
2. Luo uusi testiprojekti. Kokeile ensin Cancel. Luo sitten tyhjä projekti.
   Tuo lyhyt oma WAV. Lisää kansio, nimeä se ja siirrä sample siihen. Etsi ja esikuuntele.
3. Avaa sample Sample Studiossa. Aseta tarkat alku/loppuruudut, zoomaa ja rajaa.
   Kuuntele alkuperäinen/käsitelty, muuta EQ:ta ja tallenna uutena samplena.
4. Tee Sampler ja neljän iskun pattern. Piirrä kaksi nuottia, siirrä ja venytä,
   muuta velocitya, kokeile 1/64-ruudukkoa, Fit patternia sekä Undo/Redo.
5. Avaa Piano Performance. Soita vähintään kolmella sormella, käytä Sustainia,
   vaihda oktaavia, käännä laitetta ja sulje soittonäkymä äänen soidessa.
   Äänten pitää vapautua. Tee Drum Rack, lisää kaksi soundia ja rytmi.
   Tarkista myös 32 padin kaksi pankkia ja pankinvaihto padia pitäessä.
6. Lisää Arrangementiin Audio-, Sampler- ja Drum-raidat. Vieritä molempiin
   suuntiin. Valitse, siirrä, trimmaa, kopioi ja poista klippejä. Kumoa/palauta.
   Kokeile pinch-zoomausta klipin ja rulerin päällä. Peruttu ele ei muuta dataa.
   Tarkka 1/64-nuotin klippi on **0,0625 iskua**; ulkoasun minimileveys ei pidennä sitä.
7. Avaa ja sulje valitun raidan Mixer. Tarkista, että M/S ja ⋯ pysyvät käytettävissä.
   Säädä gain/pan ja EQ:n käyrä/numerot. Odota poistovahvistuksessa musiikin
   soidessa, peruuta ja varmista toiston jatkuvuus. Poista raita ja kumoa.
8. Käytä kuulokkeita. Lisää Loop Studioon Audio Sample, Sampler, Drum Rack ja
   Microphone. Tallenna ensimmäinen Free-otto, Finish ja toinen kerros ilman
   erillistä Play-painallusta. Kokeile Fixed, count-in, Auto Sync sekä continuous
   click. Tee Overdub, Replace ja Undo. Poista/peruuta kerros ja yksittäinen otto.
   Muiden kerrosten pitää jatkaa. Kopioi valitut kerrokset Arrangementiin.
9. Recording Studiossa valitse backing ja uusi Audio-raita. Arm, yhden tahdin
   count-in, tallenna puhetta/laulua ja Stop & Save. Vieritä ja käännä tallennuksen
   aikana: Stop/Cancel eivät saa peittyä. Tarkista trim/fade/gain/aktivointi,
   poistamisen Cancel sekä poistamisen Undo Arrangementissa.
10. Kiellä mikrofonilupa testiprofiilissa, yritä uudelleen ja myönnä lupa selaimen
    asetuksista. Kokeile kuulokkeen/äänireitin irrotusta ja sovelluksen taustalle
    siirtoa testiotossa. Säilytä tarjottu palautus-WAV ja Retry Save -otto.
    Älä sulje välilehteä, jos käyttöliittymä kertoo äänen olevan vain muistissa.
11. Valitse Masteringissa laitteita, kosketa EQ:ta ja kuuntele A/B. Vie täysi WAV
    ja MP3 sekä rajattu WAV. Kuuntele ladatut tiedostot toisessa soittimessa:
    oikea pituus, stereokanavat, sample rate ja ei ylimääräistä hiljaisuutta/leikkautumista.
    Lisää/vaihda/poista kansikuva ja tarkista release ZIP.
12. Save .EHS. Avaa tiedosto toisessa erillisessä testiprofiilissa/laitteessa.
    Varmista samplet, patternit, otot ja efektit, jatka muokkausta. Asenna shell
    ensin verkossa, siirry offlineen, sulje ja avaa PWA uudelleen. Soita paikallisia
    ja Factory-sampleja, muokkaa, tallenna EHS ja vie WAV. Kokeile myös mikrofonia,
    jos käyttöjärjestelmä sallii sen offline-tilassa; kirjaa todellinen rajoitus.

## Päivitys ja saavutettavuus

- Kahden oikean buildin päivitys tehdään erillisessä hyväksytyssä testiympäristössä.
  Pidä kaksi ikkunaa auki. Testaa Later sekä estot toiston, tallennuksen,
  viimeistelyn, palautusoton ja viennin aikana. Vasta kaikkien ikkunoiden turvallinen
  hyväksyntä saa vaihtaa buildin. Varmista tallenteiden ja EHS:n säilyminen.
- Windows: käy työ läpi näppäimistöllä. Tarkista Tab, Enter, Escape, fokuksen
  palautuminen, tekstin normaali editointi ja selaimen zoomaus.
- iPhone VoiceOver, Android TalkBack ja Windowsin ruudunlukija: tarkista nimet,
  toggle-tilat sekä tallennuksen/virheen/palautuksen ilmoitukset. Tarkista reduced motion.
- Mittaa käytettävyys myös edustavalla hitaammalla puhelimella. Työpöydän CPU-rajoitus
  ja emuloitu kosketus eivät korvaa tätä. Kaiuttimen akustinen mikrofonivuoto
  arvioidaan erikseen digitaalisesta reitityksestä.

Kaikki poikkeamat kirjataan toistettavina vaiheina. Hyväksytty automatisoitu ajo
ei yksin merkitse tämän laitetarkistuslistan läpäisyä.

## QA-04.5: lisattavat laitekokeet (ei viela suoritettu)

Tarkista mikrofonin Studio / Raw-, Smart- ja kokeellinen Speaker-profiili.
Kirjaa pyydetyt ja todelliset AEC/NS/AGC-asetukset erikseen. Vertaa kuulokkeita
kaiutintallennukseen. Kokeile Smart Loopin 1/2/4/1 tahdin ketjua: Finish, rajaus/
hiljaisuus, alkuperaisen esikuuntelu, Undo ja EHS. Kuuntele katkot sekausten ja
nakymaanvaihtojen aikana. Analysoi rytmi -toiminto ei viela korjaa rytmia.
Tarkista Master-aaltomuodon paivitystila soiton aikana ja paivitys Stopin jalkeen.
QA-05:tta ei aloiteta taman tarkistuslistan kirjoittamisella.

## QA-04.6: physical/human additions - not executed

The QA-04.5 statement that timing is analysis-only is historical. QA-04.6 adds experimental rhythmic segment correction, reversible post-capture digital gain/Smart Level and Smart editable instrument capture. This checklist update does not start QA-05.

- Record calibrated real microphone material with Raw unity, manual digital gain and Smart Level in all three studios. Compare available original and processed PCM; distinguish software gain from hardware/browser preprocessing. Include quiet music, clipping, low/high notes, percussion, vocals, noise and anti-phase stereo input.
- Perform the 120 BPM 1.13 / 2.08 / 3.15 / 1.04 bar example using microphone, microphone, Sampler and Drum Rack; repeat in another order and with alternative lengths. Listen to admission, repeated phase, seam-split held notes, overdub and Replace.
- Compare actual rhythmic correction at zero/partial/full strength on percussion, long resonances, expressive timing and stereo music. Verify no unwanted pitch/attack/tail damage. Unsupported sustained/vocal/polyphonic material must not be presented as certified.
- Test phone speaker and microphone together with browser Speaker AEC on/off, headphones, changing room position, double-talk and correlated music. Local NLMS research failed synthetic desired-signal protection and is NOT a selectable production processor. Do not certify backing removal from quieter output alone.
- Measure actual input/output/round-trip and Bluetooth route changes, sample-rate changes, manual offsets and calibration invalidation. Loop/Sample shared compensation remains unfinished.
- Test mobile thermal/memory pressure and actual 4/8/16 populated workloads with capture, Smart processing, EQ, scrolling and waveform updates. Confirm safety controls remain reachable during piano/pad focus in portrait/landscape.
- Verify original/processed EHS assets and folders, offline reload/new capture/processing, OS installation, interrupted recovery and safe multi-client update on the physical browsers/devices. Automation/synthetic streams are separate evidence.

The exact candidate and remaining engineering gates are in docs/QA046_REPORT.md and artifacts/qa04/qa046/remaining-release-gates.json.

## Prepared QA-04.7 device delta (QA-05 remains unstarted)

Use the owner-approved build in Project > About EggHeadStudio. The current local candidate is not deployed automatically. Never clear an existing production profile to diagnose a missing waveform. Preserve the affected EHS and browser/version details.

- Open an existing populated project before Play; inspect real stereo Master waveform on desktop/mobile and offline. Change track effects, sidechain, Mastering, gain, mute/solo and Undo/Redo. Check the complete song independently of export selection.
- Record multiple physical microphones/takes and transfer Loop material into Arrangement; include Sampler/Drum Rack. Save EHS, restore it in a separate disposable origin/profile and compare the actual output.
- Check wired, speakers and Bluetooth routes separately. Measure physical loopback when possible; unknown latency must remain labelled unknown/estimated. Change input/output/profile/rate and verify previous route calibration is not reused. Confirm positive/negative manual alignment while original samples remain intact.
- Test real pointer/touch/MIDI timing and held notes; microphone compensation is not proof of performance-input clock alignment.
- Review raw/smart low/mid/high/transient/sustained material by listening. Speaker AEC is experimental; digital no-leak tests do not establish acoustic cancellation or desired-voice preservation.
- Check loading, stopping, editing, long dense projects and background rendering for audible continuity and UI response. No retry/debug buttons should appear in musical workspaces. Save/recovery actions must remain usable when actual data is at risk.
- Run safe PWA updates only after saved/idle confirmation; do not force activation or erase storage. Physical mobile/installed-PWA, assistive-technology and human listening approval remain mandatory release gates.

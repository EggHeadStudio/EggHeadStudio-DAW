# QA-05: omistajan laitetestiohje

**Valmisteltu tarkistuslista. QA-05:tä ei ole aloitettu.** Käytä omistajan
hyväksymää kandidaattia. Nykyinen build ja avoimet portit: QA-04_REPORT.md.
Älä tyhjennä olemassa olevan tuotantoprofiilin sivustotietoja.

## Kirjaa jokaisesta ajosta

Päivä, testaaja, laite, käyttöjärjestelmä, selainversio, selaimen/PWA:n tila,
alatunnisteessa näkyvä build-tunniste ja raportin koko build ID, kuulokkeet/äänilaite
sekä läpäisy tai tarkka virhe. Alatunniste voi näyttää vain tunnisteen alun.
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

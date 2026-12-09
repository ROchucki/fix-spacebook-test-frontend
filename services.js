/* Fix&Spacebook — wspólny katalog usług.
   Wartość zapisywana do istniejącego pola jobs.category jest czytelną ścieżką.
   Nie wymaga nowej kolumny ani migracji Supabase. */
(function () {
  const groups = [
    {
      id: "dom",
      name: "Dom i mieszkanie",
      source: ["Budowa domu", "Elektryk", "Hydraulik", "Malarz", "Meble i zabudowa", "Montaż i naprawa", "Remont", "Złota rączka"],
      categories: [
        { id: "drobne-budowlane", name: "Drobne prace budowlane", services: [
          ["Drobne prace murarskie", "Murowanie małych elementów, naprawa drobnych ubytków i fug."],
          ["Naprawa pęknięć i ubytków", "Uzupełnianie niewielkich ubytków w ścianach i tynkach."],
          ["Montaż i demontaż lekkich elementów", "Montaż lekkich elementów wyposażenia bez ingerencji konstrukcyjnej."],
          ["Prace pomocnicze przy remoncie", "Pomoc przy przygotowaniu pomieszczenia i prostych pracach wykończeniowych."]
        ]},
        { id: "elektryka", name: "Elektryka — drobne prace", note: "Wyłącznie prace zgodne z prawem i kwalifikacjami wykonawcy; instalacje i pomiary wymagające uprawnień nie są zadaniami dla osób bez kwalifikacji.", services: [
          ["Wymiana żarówek i źródeł światła", "Wymiana dostępnych źródeł światła i prostych elementów użytkowych."],
          ["Montaż lampy lub oprawy", "Montaż lampy w istniejącym, przygotowanym punkcie — tylko przy odpowiednich kwalifikacjach."],
          ["Montaż oświetlenia dekoracyjnego", "Montaż gotowych taśm LED i oświetlenia dekoracyjnego."],
          ["Podstawowa pomoc przy osprzęcie", "Drobna pomoc przy osprzęcie elektrycznym, jeśli nie wymaga prac zastrzeżonych."]
        ]},
        { id: "hydraulika", name: "Hydraulika — drobne prace", services: [
          ["Naprawa cieknącego kranu", "Potrzebuję usunięcia niewielkiego wycieku z kranu."],
          ["Wymiana baterii lub syfonu", "Potrzebuję wymiany baterii, syfonu albo uszczelki."],
          ["Udrożnienie odpływu", "Potrzebuję udrożnienia zlewu, umywalki lub odpływu."],
          ["Montaż akcesoriów łazienkowych", "Potrzebuję zamontowania uchwytu, wieszaka lub półki."],
          ["Uszczelnianie przy wannie lub zlewie", "Potrzebuję odnowienia silikonu i uszczelnienia."]
        ]},
        { id: "malowanie", name: "Malowanie i odświeżanie", services: [
          ["Malowanie pokoju", "Potrzebuję pomalowania pokoju lub jednego pomieszczenia."],
          ["Odświeżenie ścian i sufitów", "Potrzebuję odświeżenia ścian lub sufitu."],
          ["Malowanie drzwi, ogrodzenia lub mebli", "Potrzebuję pomalowania niewielkiego elementu."],
          ["Tapetowanie i usuwanie tapet", "Potrzebuję położenia lub usunięcia tapety."]
        ]},
        { id: "meble", name: "Meble i zabudowy", services: [
          ["Składanie mebli", "Potrzebuję złożenia mebli z instrukcją."],
          ["Montaż półek i szafek", "Potrzebuję zamontowania półek, szafek lub karniszy."],
          ["Regulacja drzwi i szuflad", "Potrzebuję wyregulowania zawiasów, drzwi lub szuflad."],
          ["Drobne naprawy mebli", "Potrzebuję naprawy uchwytu, prowadnicy lub innego elementu mebla."],
          ["Montaż akcesoriów meblowych", "Potrzebuję montażu uchwytów, nóżek lub wyposażenia szafy."]
        ]},
        { id: "remont", name: "Remont i wykończenie", services: [
          ["Montaż listew przypodłogowych", "Potrzebuję zamontowania lub wymiany listew."],
          ["Układanie paneli na małej powierzchni", "Potrzebuję ułożenia paneli w niewielkim pomieszczeniu."],
          ["Silikonowanie i fugowanie", "Potrzebuję odnowienia silikonu lub uzupełnienia fug."],
          ["Naprawa drobnych uszkodzeń ścian", "Potrzebuję zaszpachlowania i przygotowania niewielkiego fragmentu ściany."],
          ["Montaż karniszy, rolet i żaluzji", "Potrzebuję zamontowania karnisza, rolety lub żaluzji."]
        ]},
        { id: "zlota", name: "Złota rączka", services: [
          ["Wieszanie obrazów i luster", "Potrzebuję powieszenia obrazów, luster lub dekoracji."],
          ["Montaż uchwytów i wieszaków", "Potrzebuję zamontowania uchwytów lub wieszaków."],
          ["Naprawa klamki lub zamka", "Potrzebuję naprawy klamki, zamka lub drobnego elementu."],
          ["Drobne naprawy domowe", "Potrzebuję pomocy przy niewielkiej naprawie w domu."],
          ["Montaż wyposażenia", "Potrzebuję skręcenia lub zamontowania prostego wyposażenia."]
        ]}
      ]
    },
    {
      id: "sprzatanie", name: "Sprzątanie i porządki", source: ["Sprzątanie"],
      categories: [
        { id: "mieszkania", name: "Mieszkania i domy", services: [
          ["Sprzątanie mieszkania", "Potrzebuję jednorazowego sprzątania mieszkania."],
          ["Sprzątanie po remoncie", "Potrzebuję sprzątania po remoncie lub pracach wykończeniowych."],
          ["Sprzątanie przed lub po przeprowadzce", "Potrzebuję przygotowania mieszkania przed przeprowadzką lub po niej."],
          ["Mycie okien", "Potrzebuję umycia okien i parapetów."],
          ["Porządki sezonowe", "Potrzebuję gruntownych porządków w domu."]
        ]},
        { id: "inne-porzadki", name: "Dodatkowe porządki", services: [
          ["Sprzątanie piwnicy lub garażu", "Potrzebuję uporządkowania piwnicy, garażu lub schowka."],
          ["Porządkowanie balkonu i tarasu", "Potrzebuję uporządkowania balkonu lub tarasu."],
          ["Prasowanie i składanie ubrań", "Potrzebuję pomocy przy prasowaniu i składaniu ubrań."],
          ["Porządkowanie szaf i rzeczy", "Potrzebuję pomocy w uporządkowaniu szaf lub rzeczy."]
        ]}
      ]
    },
    {
      id: "ogrod", name: "Ogród i otoczenie", source: ["Ogród"],
      categories: [
        { id: "pielegnacja", name: "Pielęgnacja ogrodu", services: [
          ["Koszenie trawnika", "Potrzebuję skoszenia trawnika."],
          ["Przycinanie żywopłotu i krzewów", "Potrzebuję przycięcia żywopłotu lub krzewów."],
          ["Grabienie liści i porządki sezonowe", "Potrzebuję zgrabienia liści i uporządkowania ogrodu."],
          ["Pielenie i odchwaszczanie", "Potrzebuję usunięcia chwastów z rabat lub grządek."],
          ["Podlewanie i pielęgnacja roślin", "Potrzebuję pomocy przy podlewaniu i pielęgnacji roślin."],
          ["Sadzenie roślin", "Potrzebuję posadzenia kwiatów, krzewów lub niewielkich roślin."]
        ]},
        { id: "teren", name: "Prace wokół domu", services: [
          ["Porządkowanie działki", "Potrzebuję uporządkowania działki lub terenu wokół domu."],
          ["Czyszczenie tarasu i podjazdu", "Potrzebuję wyczyszczenia tarasu, kostki lub podjazdu."],
          ["Przygotowanie ogrodu na sezon", "Potrzebuję przygotowania ogrodu na wiosnę lub zimę."],
          ["Odśnieżanie", "Potrzebuję odśnieżenia chodnika, podjazdu lub wejścia."]
        ]}
      ]
    },
    {
      id: "transport", name: "Transport i przeprowadzki", source: ["Transport"],
      categories: [
        { id: "przewoz", name: "Transport rzeczy", services: [
          ["Przewóz pojedynczych przedmiotów", "Potrzebuję przewiezienia pojedynczego przedmiotu."],
          ["Transport mebli lub sprzętu", "Potrzebuję przewiezienia mebla albo sprzętu AGD."],
          ["Odbiór i dostarczenie zakupów", "Potrzebuję odebrania i dostarczenia zakupów."],
          ["Drobna dostawa lokalna", "Potrzebuję lokalnego przewiezienia niewielkiej przesyłki."]
        ]},
        { id: "przeprowadzki", name: "Pomoc przy przeprowadzce", services: [
          ["Noszenie i przenoszenie rzeczy", "Potrzebuję pomocy przy noszeniu i przenoszeniu rzeczy."],
          ["Pakowanie i rozpakowywanie", "Potrzebuję pomocy przy pakowaniu lub rozpakowywaniu."],
          ["Demontaż i montaż mebli do transportu", "Potrzebuję przygotowania mebli do przewozu."],
          ["Pomoc przy małej przeprowadzce", "Potrzebuję pomocy przy niewielkiej przeprowadzce."]
        ]}
      ]
    },
    {
      id: "motoryzacja", name: "Motoryzacja i rowery", source: ["Motoryzacja"],
      categories: [
        { id: "rowery", name: "Rowery i hulajnogi", services: [
          ["Podstawowy serwis roweru", "Potrzebuję podstawowego przeglądu roweru."],
          ["Regulacja hamulców lub przerzutek", "Potrzebuję regulacji hamulców albo przerzutek."],
          ["Wymiana dętki lub opony", "Potrzebuję wymiany dętki lub opony."],
          ["Czyszczenie i konserwacja roweru", "Potrzebuję wyczyszczenia i konserwacji roweru."]
        ]},
        { id: "samochod", name: "Samochód — pielęgnacja i drobna pomoc", note: "Naprawy wpływające na bezpieczeństwo pojazdu powinny być wykonywane wyłącznie przez osoby z odpowiednimi kwalifikacjami.", services: [
          ["Mycie i sprzątanie samochodu", "Potrzebuję umycia lub posprzątania samochodu."],
          ["Czyszczenie wnętrza samochodu", "Potrzebuję dokładnego wyczyszczenia wnętrza auta."],
          ["Podstawowa pielęgnacja samochodu", "Potrzebuję podstawowej pielęgnacji samochodu."],
          ["Pomoc przy prostych czynnościach", "Potrzebuję pomocy przy prostej czynności przy samochodzie."]
        ]}
      ]
    },
    {
      id: "pomoc", name: "Opieka i pomoc codzienna", source: ["Złota rączka (pomoc codzienna — przeniesione)"],
      categories: [
        { id: "zwierzeta", name: "Opieka nad zwierzętami", services: [
          ["Wyprowadzanie psa", "Potrzebuję wyprowadzania psa."],
          ["Opieka nad zwierzęciem podczas wyjazdu", "Potrzebuję opieki nad zwierzęciem podczas mojej nieobecności."],
          ["Karmienie i wizyta u zwierzęcia", "Potrzebuję karmienia lub krótkiej wizyty u zwierzęcia."],
          ["Transport zwierzęcia", "Potrzebuję pomocy w przewiezieniu zwierzęcia."]
        ]},
        { id: "codzienna", name: "Pomoc w codziennych sprawach", services: [
          ["Pomoc w zakupach", "Potrzebuję pomocy w zrobieniu lub dostarczeniu zakupów."],
          ["Drobna pomoc domowa", "Potrzebuję pomocy w codziennych, prostych czynnościach."],
          ["Towarzyszenie podczas wyjścia", "Potrzebuję towarzystwa podczas spaceru lub wyjścia."],
          ["Pomoc w obsłudze telefonu lub komputera", "Potrzebuję pomocy w ustawieniu telefonu lub komputera."]
        ]},
        { id: "dzieci-seniorzy", name: "Pomoc rodzinie", note: "Opieka nad dziećmi i osobami wymagającymi szczególnej opieki wymaga osobnej weryfikacji zasad bezpieczeństwa i kwalifikacji przed uruchomieniem.", services: [
          ["Pomoc w opiece nad dzieckiem", "Opisz zakres i czas pomocy; ogłoszenie podlega dodatkowym zasadom bezpieczeństwa."],
          ["Pomoc osobie starszej w sprawach codziennych", "Potrzebuję pomocy w zakupach lub prostych sprawach codziennych."]
        ]}
      ]
    },
    {
      id: "nauka", name: "Nauka, szkolenia i języki", source: ["Szkolenia i języki obce"],
      categories: [
        { id: "korepetycje", name: "Korepetycje i nauka", services: [
          ["Korepetycje szkolne", "Potrzebuję korepetycji z wybranego przedmiotu."],
          ["Nauka języka obcego", "Potrzebuję lekcji języka obcego."],
          ["Konwersacje językowe", "Potrzebuję ćwiczyć rozmowę w języku obcym."],
          ["Pomoc w nauce i przygotowaniu do sprawdzianu", "Potrzebuję pomocy w przygotowaniu do sprawdzianu."]
        ]},
        { id: "umiejetnosci", name: "Umiejętności i szkolenia", services: [
          ["Podstawy obsługi komputera", "Potrzebuję nauczyć się podstaw obsługi komputera."],
          ["Obsługa smartfona i aplikacji", "Potrzebuję pomocy w nauce obsługi smartfona lub aplikacji."],
          ["Lekcje muzyki lub rysunku", "Potrzebuję indywidualnych lekcji muzyki lub rysunku."],
          ["Konsultacja i nauka praktycznej umiejętności", "Opisz umiejętność, której chcesz się nauczyć."]
        ]}
      ]
    },
    {
      id: "kreatywne", name: "Projektowanie, kreatywne i wydarzenia", source: ["Organizacja imprez", "Projektowanie"],
      categories: [
        { id: "projektowanie", name: "Projektowanie i grafika", services: [
          ["Projekt prostej grafiki", "Potrzebuję przygotowania prostej grafiki."],
          ["Projekt zaproszenia lub plakatu", "Potrzebuję projektu zaproszenia, plakatu lub ulotki."],
          ["Pomoc w aranżacji wnętrza", "Potrzebuję pomysłów na aranżację pomieszczenia."],
          ["Prosta wizualizacja lub rysunek", "Potrzebuję prostej wizualizacji albo rysunku."]
        ]},
        { id: "foto-video", name: "Fotografia i wideo", services: [
          ["Fotografowanie małego wydarzenia", "Potrzebuję fotografa na niewielkie wydarzenie."],
          ["Obróbka zdjęć", "Potrzebuję obróbki zdjęć."],
          ["Montaż krótkiego filmu", "Potrzebuję zmontowania krótkiego filmu."],
          ["Nagranie krótkiego materiału", "Potrzebuję nagrania krótkiego materiału."]
        ]},
        { id: "wydarzenia", name: "Pomoc przy wydarzeniach", services: [
          ["Przygotowanie i dekorowanie sali", "Potrzebuję pomocy w przygotowaniu i dekorowaniu sali."],
          ["Pomoc organizacyjna podczas imprezy", "Potrzebuję pomocy organizacyjnej podczas małego wydarzenia."],
          ["Montaż i demontaż dekoracji", "Potrzebuję pomocy przy dekoracjach."],
          ["Pomoc przy przyjęciu", "Potrzebuję pomocy przy przygotowaniu niewielkiego przyjęcia."]
        ]}
      ]
    },
    {
      id: "zdalne", name: "Usługi zdalne i pomoc administracyjna", source: ["Usługi dla biznesu", "Usługi finansowe", "Usługi prawne i administracyjne", "Usługi zdalne"],
      categories: [
        { id: "biurowe", name: "Prosta pomoc biurowa", services: [
          ["Wprowadzanie i porządkowanie danych", "Potrzebuję wprowadzenia lub uporządkowania danych."],
          ["Formatowanie dokumentów", "Potrzebuję sformatowania dokumentu."],
          ["Przepisywanie nagrań i tekstów", "Potrzebuję przepisania nagrania lub tekstu."],
          ["Pomoc administracyjna", "Potrzebuję pomocy w uporządkowaniu dokumentów lub prostych sprawach administracyjnych."]
        ]},
        { id: "jezykowe", name: "Teksty i języki", services: [
          ["Korekta tekstu", "Potrzebuję korekty tekstu."],
          ["Tłumaczenie nieprzysięgłe", "Potrzebuję tłumaczenia tekstu; nie dotyczy tłumaczeń wymagających uprawnień."],
          ["Przygotowanie prezentacji", "Potrzebuję przygotowania lub poprawienia prezentacji."],
          ["Tworzenie prostych treści", "Potrzebuję przygotowania krótkiego tekstu lub opisu."]
        ]},
        { id: "mikrobiznes", name: "Wsparcie małej działalności", services: [
          ["Prosta obsługa ogłoszeń i katalogów", "Potrzebuję pomocy w uzupełnieniu ogłoszeń lub katalogu."],
          ["Porządkowanie plików i dokumentów", "Potrzebuję uporządkowania plików lub dokumentów."],
          ["Wsparcie w przygotowaniu materiałów", "Potrzebuję pomocy w przygotowaniu prostych materiałów."]
        ]},
        { id: "specjalistyczne", name: "Usługi specjalistyczne — zakres ograniczony", note: "Doradztwo prawne, podatkowe, inwestycyjne, księgowe i usługi regulowane nie są uruchamiane jako zwykłe zlecenia prywatne. Wymagają osobnej decyzji, weryfikacji kwalifikacji i zasad odpowiedzialności.", services: [
          ["Pomoc w wypełnieniu formularza", "Potrzebuję technicznej pomocy w wypełnieniu formularza, bez doradztwa prawnego lub finansowego."],
          ["Porządkowanie dokumentacji", "Potrzebuję uporządkowania dokumentów bez interpretacji prawnej lub księgowej."]
        ]}
      ]
    },
    {
      id: "uroda", name: "Uroda i pielęgnacja", source: ["Zdrowie i uroda"],
      categories: [
        { id: "uroda", name: "Usługi kosmetyczne i pielęgnacyjne", note: "Wyłącznie usługi niemedyczne. Zabiegi medyczne, diagnostyka i świadczenia wymagające uprawnień pozostają poza zwykłym katalogiem.", services: [
          ["Makijaż okolicznościowy", "Potrzebuję makijażu na wydarzenie."],
          ["Stylizacja włosów", "Potrzebuję prostej stylizacji włosów."],
          ["Manicure pielęgnacyjny", "Potrzebuję podstawowej usługi pielęgnacyjnej dłoni."],
          ["Pielęgnacja i porady niemedyczne", "Opisz usługę pielęgnacyjną; bez diagnozowania i leczenia."]
        ]}
      ]
    }
  ];

  const services = [];
  groups.forEach(group => group.categories.forEach(category => category.services.forEach(([name, example], index) => {
    const path = [group.name, category.name, name].join(" / ");
    services.push({
      id: [group.id, category.id, index + 1].join("-"),
      groupId: group.id,
      groupName: group.name,
      categoryId: category.id,
      categoryName: category.name,
      name,
      path,
      exampleRequest: example,
      exampleOffer: "Oferuję usługę: " + name.toLowerCase() + ". Opisz doświadczenie, zakres i obszar działania.",
      aliases: [name, category.name, group.name]
    });
  })));

  window.FIX_TAXONOMY = { version: "0.2.0", groups, services };
})();
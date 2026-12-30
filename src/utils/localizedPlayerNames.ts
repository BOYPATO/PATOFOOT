import { Club } from '../types/game';

interface LocaleNamePool {
  firstNames: string[];
  lastNames: string[];
  /** Some cultures (e.g. East Asia) put surname first in football display, optional */
  surnameFirst?: boolean;
}

interface CountryProfile {
  /** Display nationality stored on Player.nationality */
  nationality: string;
  poolKey: string;
  cities: string[];
  /** Realistic neighbor/regional countries for occasional academy talents on wider tryouts */
  neighbors: string[];
}

function normalizeCountryKey(value?: string): string {
  return (value || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const NAME_POOLS: Record<string, LocaleNamePool> = {
  brazil: {
    firstNames: [
      'Kauã', 'Estevão', 'Rayan', 'Lorran', 'Endrick', 'Breno', 'Riquelme', 'Matheus',
      'João Pedro', 'Luis Guilherme', 'Kayky', 'Vitor', 'Pedrinho', 'Gabriel', 'Davi', 'Yago',
      'Thalles', 'Kauan', 'Ryan', 'Luan', 'Arthur', 'Bernardo', 'Otávio', 'Murilo',
      'Enzo', 'Pietro', 'Calebe', 'Ítalo', 'Weskley', 'Bruno', 'Lucas', 'Caio',
      'Ruan', 'Henrique', 'Gustavo', 'Mateus', 'Vinícius', 'Thiago', 'Rafael', 'Danilo',
    ],
    lastNames: [
      'Nogueira', 'Andrade', 'Gonçalves', 'Teixeira', 'Prado', 'Monteiro', 'Rezende', 'Sampaio',
      'Cavalcanti', 'Bezerra', 'Fagundes', 'Machado', 'Silveira', 'Pacheco', 'França', 'Araújo',
      'Dantas', 'Ribeiro', 'Moraes', 'Cardoso', 'Bastos', 'Queiroz', 'Menezes', 'Siqueira',
      'Almeida', 'Ferreira', 'Santana', 'Borges', 'Gomes', 'Costa', 'Duarte', 'Barros',
    ],
  },
  england: {
    firstNames: [
      'Oliver', 'Harry', 'Jack', 'George', 'Charlie', 'Alfie', 'Jude', 'Mason',
      'Callum', 'Declan', 'Ethan', 'Archie', 'Finley', 'Freddie', 'Toby', 'Harvey',
      'Connor', 'Ben', 'Sam', 'Lewis', 'Reece', 'Kieran', 'Marcus', 'Cole',
      'Myles', 'Jaden', 'Tyler', 'Jamie', 'Owen', 'Luke', 'Dylan', 'Noah',
    ],
    lastNames: [
      'Smith', 'Jones', 'Taylor', 'Brown', 'Williams', 'Wilson', 'Clarke', 'Wright',
      'Walker', 'Robinson', 'Hall', 'Green', 'Baker', 'Harris', 'Wood', 'Thompson',
      'White', 'Jackson', 'Cooper', 'Edwards', 'Turner', 'Ward', 'Palmer', 'Bowen',
      'Watkins', 'Fletcher', 'Barker', 'Hughes', 'Carter', 'Mitchell', 'Phillips', 'Bennett',
    ],
  },
  scotland: {
    firstNames: [
      'Callum', 'Kieran', 'Fraser', 'Ewan', 'Hamish', 'Rory', 'Lachlan', 'Scott',
      'Alistair', 'Gregor', 'Finlay', 'Ross', 'Craig', 'Stuart', 'Gavin', 'Blair',
      'Lewis', 'Cammy', 'Jamie', 'Kerr', 'Mikey', 'Arran', 'Liam', 'Declan',
    ],
    lastNames: [
      'McGregor', 'Robertson', 'McGinn', 'Fraser', 'Campbell', 'Stewart', 'Morrison', 'Reid',
      'MacDonald', 'Hendry', 'Armstrong', 'Patterson', 'Ferguson', 'McKenna', 'Murray', 'Ross',
      'Wallace', 'Johnston', 'MacLeod', 'Kerr', 'Dunn', 'McLean', 'Boyd', 'Miller',
    ],
  },
  wales: {
    firstNames: [
      'Gareth', 'Ben', 'Brennan', 'Rhys', 'Ceri', 'Dafydd', 'Gethin', 'Owen',
      'Ioan', 'Osian', 'Dylan', 'Harri', 'Iwan', 'Rhodri', 'Tomos', 'Morgan',
      'Lewis', 'Aaron', 'Callum', 'Jac', 'Aled', 'Elis', 'Liam', 'Kieron',
    ],
    lastNames: [
      'Davies', 'Evans', 'Williams', 'Thomas', 'Roberts', 'Jones', 'Morgan', 'Griffiths',
      'Hughes', 'Owen', 'Phillips', 'Jenkins', 'Lewis', 'Rees', 'James', 'Price',
      'Richards', 'Powell', 'Edwards', 'Ward', 'Bale', 'Mepham', 'Rodon', 'Ramsey',
    ],
  },
  ireland: {
    firstNames: [
      'Seamus', 'Conor', 'Cian', 'Oisín', 'Finn', 'Darragh', 'Eoin', 'Ronan',
      'Kieran', 'Sean', 'Liam', 'Cormac', 'Tadhg', 'Callum', 'Shane', 'Aidan',
      'Adam', 'Evan', 'Troy', 'Caoimhín', 'Ryan', 'Gavin', 'Nathan', 'Dara',
    ],
    lastNames: [
      'Murphy', 'Kelly', 'O’Sullivan', 'Walsh', 'O’Brien', 'Byrne', 'Ryan', 'O’Connor',
      'Doyle', 'McCarthy', 'Gallagher', 'O’Neill', 'Doherty', 'Kennedy', 'Lynch', 'Murray',
      'Quinn', 'Moore', 'Brady', 'Kelleher', 'Collins', 'Duffy', 'Egan', 'Cullen',
    ],
  },
  spain: {
    firstNames: [
      'Hugo', 'Álvaro', 'Pablo', 'Martín', 'Lucas', 'Diego', 'Adrián', 'Iker',
      'Sergio', 'Unai', 'Gavi', 'Aitor', 'Yeremy', 'Nico', 'Marc', 'Pau',
      'Óscar', 'Rubén', 'Marcos', 'Mario', 'Dani', 'Javi', 'Borja', 'Carlos',
      'Ander', 'Arnau', 'Ferran', 'Eric', 'Jorge', 'David', 'Miguel', 'Raúl',
    ],
    lastNames: [
      'García', 'Fernández', 'González', 'Rodríguez', 'López', 'Martínez', 'Sánchez', 'Pérez',
      'Gómez', 'Martín', 'Jiménez', 'Ruiz', 'Hernández', 'Díaz', 'Moreno', 'Álvarez',
      'Muñoz', 'Romero', 'Alonso', 'Navarro', 'Torres', 'Domínguez', 'Vázquez', 'Ramos',
      'Serrano', 'Blanco', 'Molina', 'Castro', 'Ortega', 'Delgado', 'Herrera', 'Medina',
    ],
  },
  portugal: {
    firstNames: [
      'Diogo', 'João', 'Tiago', 'Rúben', 'Gonçalo', 'Rafael', 'Tomás', 'Martim',
      'Afonso', 'Duarte', 'Vasco', 'Rodrigo', 'Nuno', 'André', 'Bernardo', 'Francisco',
      'Pedro', 'Fábio', 'Renato', 'Vítor', 'Guilherme', 'Simão', 'Miguel', 'Lourenço',
      'Daniel', 'Henrique', 'Sérgio', 'Ricardo', 'Mateus', 'Dinis',
    ],
    lastNames: [
      'Silva', 'Santos', 'Ferreira', 'Pereira', 'Oliveira', 'Costa', 'Rodrigues', 'Martins',
      'Sousa', 'Fernandes', 'Gonçalves', 'Gomes', 'Lopes', 'Marques', 'Alves', 'Almeida',
      'Ribeiro', 'Pinto', 'Carvalho', 'Teixeira', 'Moreira', 'Correia', 'Mendes', 'Nunes',
      'Soares', 'Vieira', 'Monteiro', 'Cardoso', 'Rocha', 'Neves',
    ],
  },
  italy: {
    firstNames: [
      'Lorenzo', 'Matteo', 'Alessandro', 'Federico', 'Andrea', 'Niccolò', 'Riccardo', 'Davide',
      'Marco', 'Francesco', 'Giacomo', 'Simone', 'Filippo', 'Tommaso', 'Edoardo', 'Samuele',
      'Leonardo', 'Gabriele', 'Luca', 'Stefano', 'Pietro', 'Michele', 'Giorgio', 'Antonio',
      'Mattia', 'Cristian', 'Diego', 'Manuel', 'Mirko', 'Enrico',
    ],
    lastNames: [
      'Rossi', 'Russo', 'Ferrari', 'Esposito', 'Bianchi', 'Romano', 'Colombo', 'Ricci',
      'Marino', 'Greco', 'Bruno', 'Gallo', 'Conti', 'De Luca', 'Mancini', 'Costa',
      'Giordano', 'Rizzo', 'Lombardi', 'Moretti', 'Barbieri', 'Fontana', 'Santoro', 'Mariani',
      'Rinaldi', 'Caruso', 'Ferrara', 'Galli', 'Martini', 'Leone',
    ],
  },
  france: {
    firstNames: [
      'Lucas', 'Théo', 'Mathis', 'Hugo', 'Kylian', 'Antoine', 'Maxime', 'Clément',
      'Nolan', 'Enzo', 'Léo', 'Jules', 'Raphaël', 'Arthur', 'Axel', 'Florian',
      'Yanis', 'Rayane', 'Sofiane', 'Ibrahim', 'Moussa', 'Ousmane', 'Adrien', 'Benoît',
      'Romain', 'Julien', 'Bastien', 'Corentin', 'Tanguy', 'Sacha',
    ],
    lastNames: [
      'Martin', 'Bernard', 'Thomas', 'Petit', 'Robert', 'Richard', 'Durand', 'Dubois',
      'Moreau', 'Laurent', 'Simon', 'Michel', 'Lefebvre', 'Leroy', 'Roux', 'David',
      'Bertrand', 'Morel', 'Fournier', 'Girard', 'Bonnet', 'Dupont', 'Lambert', 'Fontaine',
      'Rousseau', 'Vincent', 'Muller', 'Mercier', 'Diallo', 'Camara', 'Konaté', 'Traoré',
    ],
  },
  germany: {
    firstNames: [
      'Lukas', 'Leon', 'Jonas', 'Felix', 'Maximilian', 'Paul', 'Finn', 'Julian',
      'Florian', 'Niklas', 'Tobias', 'Tim', 'Jan', 'Nico', 'Moritz', 'Philipp',
      'Sebastian', 'Fabian', 'Marcel', 'David', 'Eric', 'Tom', 'Noah', 'Ben',
      'Lennart', 'Mats', 'Kilian', 'Linus', 'Mika', 'Emil',
    ],
    lastNames: [
      'Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Meyer', 'Wagner', 'Becker',
      'Schulz', 'Hoffmann', 'Schäfer', 'Koch', 'Bauer', 'Richter', 'Klein', 'Wolf',
      'Schröder', 'Neumann', 'Schwarz', 'Zimmermann', 'Braun', 'Krüger', 'Hofmann', 'Hartmann',
      'Lange', 'Schmitt', 'Werner', 'Schmitz', 'Krause', 'Meier',
    ],
  },
  netherlands: {
    firstNames: [
      'Daan', 'Sem', 'Lucas', 'Levi', 'Bram', 'Milan', 'Luuk', 'Thijs',
      'Sven', 'Joris', 'Wout', 'Tijmen', 'Koen', 'Niels', 'Mats', 'Jesse',
      'Rens', 'Stijn', 'Bart', 'Tim', 'Denzel', 'Xavi', 'Jurriën', 'Mees',
      'Gijs', 'Ruben', 'Thomas', 'Teun', 'Pepijn', 'Sam',
    ],
    lastNames: [
      'De Jong', 'Jansen', 'De Vries', 'Van den Berg', 'Van Dijk', 'Bakker', 'Janssen', 'Visser',
      'Smit', 'Meijer', 'De Boer', 'Mulder', 'De Groot', 'Bos', 'Vos', 'Peters',
      'Hendriks', 'Van Leeuwen', 'Dekker', 'Brouwer', 'De Wit', 'Dijkstra', 'Smits', 'Kok',
      'Kramer', 'Schouten', 'Klaassen', 'Timber', 'Brobbey', 'Vermeulen',
    ],
  },
  belgium: {
    firstNames: [
      'Arthur', 'Louis', 'Liam', 'Jules', 'Noah', 'Lucas', 'Wout', 'Thibo',
      'Dries', 'Senne', 'Kobe', 'Xander', 'Loïc', 'Maxime', 'Cédric', 'Arne',
      'Yari', 'Aster', 'Zeno', 'Romeo', 'Matteo', 'Nathan', 'Hugo', 'Benoît',
    ],
    lastNames: [
      'Peeters', 'Janssens', 'Maes', 'Jacobs', 'Mertens', 'Willems', 'Claes', 'Goossens',
      'Wouters', 'De Smet', 'Vermeulen', 'Pauwels', 'Dubois', 'Lambert', 'Dupont', 'Simon',
      'Laurent', 'Dumont', 'Renard', 'Vanaken', 'Tielemans', 'De Ketelaere', 'Saelemaekers', 'Faes',
    ],
  },
  nordic: {
    firstNames: [
      'Mikkel', 'Kasper', 'Rasmus', 'Emil', 'Tobias', 'Frederik', 'Lukas', 'Viktor',
      'Erik', 'Oskar', 'Alexander', 'Jonas', 'Martin', 'Sander', 'Magnus', 'Andreas',
      'Henrik', 'Mathias', 'Filip', 'Isak', 'Linus', 'Jesper', 'Nikolaj', 'Sebastian',
    ],
    lastNames: [
      'Hansen', 'Nielsen', 'Jensen', 'Møller', 'Andersson', 'Johansson', 'Karlsson', 'Nilsson',
      'Eriksson', 'Larsson', 'Olsson', 'Lindqvist', 'Bergström', 'Nyström', 'Olsen', 'Larsen',
      'Solberg', 'Bakke', 'Halvorsen', 'Dahl', 'Strand', 'Lund', 'Holm', 'Svensson',
    ],
  },
  slavic_west: {
    firstNames: [
      'Jakub', 'Kacper', 'Mateusz', 'Piotr', 'Marek', 'Tomáš', 'Ondřej', 'Lukáš',
      'Jan', 'Filip', 'Adam', 'Martin', 'Michal', 'Bartosz', 'Szymon', 'Patryk',
      'Dawid', 'Kamil', 'Wojciech', 'Radek', 'David', 'Milan', 'Juraj', 'Václav',
    ],
    lastNames: [
      'Nowak', 'Kowalski', 'Wiśniewski', 'Wójcik', 'Kamiński', 'Lewandowski', 'Zieliński', 'Szymański',
      'Novák', 'Svoboda', 'Novotný', 'Dvořák', 'Černý', 'Procházka', 'Kučera', 'Veselý',
      'Kováč', 'Varga', 'Horváth', 'Kráľ', 'Kowalczyk', 'Błaszczykowski', 'Piatek', 'Jankowski',
    ],
  },
  balkan: {
    firstNames: [
      'Luka', 'Marko', 'Nikola', 'Stefan', 'Filip', 'Ivan', 'Josip', 'Mateo',
      'Petar', 'Dušan', 'Aleksandar', 'Nemanja', 'Miloš', 'Lazar', 'Bruno', 'Lovro',
      'Ante', 'Dino', 'Mislav', 'Jakov', 'Borut', 'Andrej', 'Miha', 'Uroš',
    ],
    lastNames: [
      'Petrović', 'Jovanović', 'Nikolić', 'Marković', 'Đorđević', 'Stojanović', 'Ilić', 'Stanković',
      'Horvat', 'Kovačević', 'Babić', 'Marić', 'Jurić', 'Novak', 'Kovačić', 'Vuković',
      'Knežević', 'Perić', 'Pavlović', 'Tadić', 'Mitrović', 'Vlahović', 'Pašalić', 'Majer',
    ],
  },
  east_slavic: {
    firstNames: [
      'Oleksandr', 'Artem', 'Mykhailo', 'Taras', 'Dmytro', 'Andriy', 'Bohdan', 'Vitaliy',
      'Ivan', 'Maksim', 'Sergei', 'Aleksei', 'Nikita', 'Kirill', 'Vladislav', 'Egor',
      'Roman', 'Denys', 'Viktor', 'Yaroslav', 'Ilya', 'Matvey', 'Georgiy', 'Fedor',
    ],
    lastNames: [
      'Shevchenko', 'Kovalenko', 'Bondarenko', 'Tkachenko', 'Melnyk', 'Kravchenko', 'Boyko', 'Savchenko',
      'Ivanov', 'Smirnov', 'Kuznetsov', 'Popov', 'Sokolov', 'Morozov', 'Volkov', 'Petrov',
      'Zinchenko', 'Mudryk', 'Golovin', 'Zakharyan', 'Dovbyk', 'Tsygankov', 'Orlov', 'Fedorov',
    ],
  },
  hungary: {
    firstNames: [
      'Dominik', 'Ádám', 'Máté', 'Dániel', 'Balázs', 'László', 'Bence', 'Zsolt',
      'Gábor', 'Péter', 'Márk', 'Tamás', 'András', 'Attila', 'Kristóf', 'Kevin',
      'Levente', 'Milán', 'Dávid', 'Botond',
    ],
    lastNames: [
      'Nagy', 'Kovács', 'Tóth', 'Szabó', 'Horváth', 'Varga', 'Kiss', 'Molnár',
      'Németh', 'Farkas', 'Balogh', 'Papp', 'Takács', 'Juhász', 'Szalai', 'Kerkez',
      'Orbán', 'Sallai', 'Gazdag', 'Schäfer',
    ],
  },
  romania: {
    firstNames: [
      'Andrei', 'Alexandru', 'Radu', 'Ianis', 'Florin', 'Mihai', 'Vlad', 'Cristian',
      'Darius', 'Denis', 'Răzvan', 'Nicolae', 'Gheorghe', 'Ionuț', 'Valentin', 'Bogdan',
      'Cătălin', 'Octavian', 'Tudor', 'Rareș',
    ],
    lastNames: [
      'Popescu', 'Ionescu', 'Popa', 'Radu', 'Dumitru', 'Stan', 'Stoica', 'Gheorghe',
      'Matei', 'Ciobanu', 'Rusu', 'Munteanu', 'Marin', 'Tudor', 'Drăgușin', 'Stanciu',
      'Man', 'Coman', 'Olaru', 'Hagi',
    ],
  },
  georgia: {
    firstNames: [
      'Khvicha', 'Giorgi', 'Zuriko', 'Luka', 'Saba', 'Otar', 'Budu', 'Nika',
      'Levan', 'Davit', 'Irakli', 'Guram', 'Tornike', 'Anzor', 'Sandro', 'Beka',
    ],
    lastNames: [
      'Kvaratskhelia', 'Mamardashvili', 'Mikautadze', 'Davitashvili', 'Chakvetadze', 'Kashia',
      'Lochoshvili', 'Kakabadze', 'Kiteishvili', 'Kochorashvili', 'Zivzivadze', 'Beridze',
      'Gelashvili', 'Kapanadze', 'Tsiklauri', 'Maisuradze',
    ],
  },
  greece: {
    firstNames: [
      'Giorgos', 'Kostas', 'Nikos', 'Dimitris', 'Giannis', 'Vangelis', 'Tasos', 'Petros',
      'Andreas', 'Christos', 'Alexandros', 'Stefanos', 'Konstantinos', 'Fotis', 'Manolis', 'Panagiotis',
    ],
    lastNames: [
      'Papadopoulos', 'Georgiou', 'Dimitriou', 'Nikolaou', 'Papageorgiou', 'Oikonomou',
      'Pavlidis', 'Tzolis', 'Ioannidis', 'Bakasetas', 'Mavropanos', 'Tsimikas',
      'Vlachodimos', 'Siopis', 'Konstantelias', 'Rota',
    ],
  },
  turkey: {
    firstNames: [
      'Arda', 'Kerem', 'Hakan', 'Kenan', 'Ferdi', 'Orkun', 'Barış', 'Yunus',
      'Semih', 'Mert', 'Emre', 'Burak', 'Can', 'Ozan', 'Yusuf', 'İsmail',
      'Enes', 'Samet', 'Eren', 'Taha', 'Onur', 'Kaan', 'Selim', 'Batu',
    ],
    lastNames: [
      'Yılmaz', 'Kaya', 'Demir', 'Çelik', 'Şahin', 'Yıldız', 'Yıldırım', 'Öztürk',
      'Aydın', 'Özdemir', 'Arslan', 'Doğan', 'Kılıç', 'Aslan', 'Çetin', 'Kara',
      'Koç', 'Kurt', 'Özkan', 'Güler', 'Aktürkoğlu', 'Kökçü', 'Kadıoğlu', 'Bayındır',
    ],
  },
  argentina_uruguay: {
    firstNames: [
      'Mateo', 'Thiago', 'Lautaro', 'Julián', 'Valentín', 'Franco', 'Tomás', 'Nicolás',
      'Agustín', 'Facundo', 'Lucas', 'Benjamín', 'Ramiro', 'Santiago', 'Federico', 'Matías',
      'Joaquín', 'Nahuel', 'Bautista', 'Geronimo', 'Ignacio', 'Leandro', 'Enzo', 'Alan',
      'Emiliano', 'Maximiliano', 'Rodrigo', 'Martín', 'Bruno', 'Gonzalo',
    ],
    lastNames: [
      'González', 'Rodríguez', 'Gómez', 'Fernández', 'López', 'Díaz', 'Martínez', 'Pérez',
      'Romero', 'Sánchez', 'García', 'Sosa', 'Torres', 'Álvarez', 'Benítez', 'Acosta',
      'Medina', 'Ruiz', 'Herrera', 'Aguirre', 'Pereyra', 'Gutiérrez', 'Giménez', 'Molina',
      'Castro', 'Silva', 'Vázquez', 'Domínguez', 'Morales', 'Ledesma',
    ],
  },
  hispanic_latam: {
    firstNames: [
      'Mateo', 'Santiago', 'Sebastián', 'Alejandro', 'Diego', 'Daniel', 'Andrés', 'Carlos',
      'Luis', 'Gabriel', 'Juan', 'Camilo', 'Cristian', 'Miguel', 'David', 'Esteban',
      'Kevin', 'Jhon', 'Yerry', 'Brayan', 'Felipe', 'Iván', 'Jorge', 'Óscar',
      'Piero', 'Renato', 'Moises', 'Ángel', 'Marcos', 'Eduardo',
    ],
    lastNames: [
      'Rojas', 'Vargas', 'Muñoz', 'Castillo', 'Jiménez', 'Morales', 'Ortiz', 'Gutiérrez',
      'Chávez', 'Ramos', 'Mendoza', 'Guerrero', 'Salazar', 'Cruz', 'Flores', 'Ramírez',
      'Espinoza', 'Valdez', 'Cárdenas', 'Arias', 'Paredes', 'Quispe', 'Caicedo', 'Valencia',
      'Cardona', 'Córdoba', 'Peña', 'Cabrera', 'Aguilar', 'Navarro',
    ],
  },
  mexico_central: {
    firstNames: [
      'Mateo', 'Santiago', 'Diego', 'Luis', 'Carlos', 'Jesús', 'Miguel', 'José',
      'Alejandro', 'Daniel', 'Fernando', 'Eduardo', 'Jorge', 'Ricardo', 'Erick', 'Alexis',
      'César', 'Gilberto', 'Obed', 'Marcelo', 'Roberto', 'Raúl', 'Héctor', 'Andrés',
      'Kevin', 'Bryan', 'Anthony', 'Keylor', 'Joel', 'Alberth',
    ],
    lastNames: [
      'Hernández', 'García', 'Martínez', 'López', 'González', 'Pérez', 'Rodríguez', 'Sánchez',
      'Ramírez', 'Cruz', 'Flores', 'Gómez', 'Morales', 'Vázquez', 'Jiménez', 'Reyes',
      'Díaz', 'Torres', 'Gutiérrez', 'Ruiz', 'Mendoza', 'Aguilar', 'Ortiz', 'Moreno',
      'Castillo', 'Romero', 'Álvarez', 'Méndez', 'Chávez', 'Juárez',
    ],
  },
  usa_canada_oceania: {
    firstNames: [
      'Mason', 'Liam', 'Noah', 'Ethan', 'Logan', 'Lucas', 'Caleb', 'Tyler',
      'Cole', 'Owen', 'Carter', 'Dylan', 'Gavin', 'Weston', 'Christian', 'Gio',
      'Brenden', 'Tanner', 'Aidan', 'Riley', 'Lachlan', 'Jack', 'Mitchell', 'Callum',
      'Chris', 'Jayden', 'Jordan', 'Brandon', 'Cameron', 'Austin',
    ],
    lastNames: [
      'Smith', 'Johnson', 'Miller', 'Davis', 'Brown', 'Wilson', 'Moore', 'Taylor',
      'Anderson', 'Thomas', 'Jackson', 'White', 'Harris', 'Martin', 'Thompson', 'Clark',
      'Lewis', 'Robinson', 'Walker', 'Young', 'Adams', 'Brooks', 'McKennie', 'Turner',
      'Sargent', 'Ryan', 'Duke', 'Irvine', 'Wood', 'Campbell',
    ],
  },
  caribbean_anglo: {
    firstNames: [
      'Leon', 'Demarai', 'Michail', 'Shamar', 'Bobby', 'Andre', 'Ravel', 'Damion',
      'Kemar', 'Joel', 'Ethan', 'Kaheim', 'Renaldo', 'Tyrese', 'Levi', 'Ajani',
      'Daniel', 'Kadeem', 'Devon', 'Alvin',
    ],
    lastNames: [
      'Bailey', 'Gray', 'Antonio', 'Nicholson', 'Reid', 'Blake', 'Campbell', 'Brown',
      'Williams', 'Gordon', 'Grant', 'Powell', 'Pinnock', 'Lowe', 'Dixon', 'Garcia',
      'Thomas', 'Joseph', 'Charles', 'Baptiste',
    ],
  },
  caribbean_francophone: {
    firstNames: [
      'Duckens', 'Frantzdy', 'Derrick', 'Johny', 'Carlens', 'Ricardo', 'Jean', 'Wilde',
      'Bryan', 'Danley', 'Steeven', 'Leverton', 'Josué', 'Marcus', 'Alex', 'Mikaël',
    ],
    lastNames: [
      'Jean', 'Pierre', 'Joseph', 'Louis', 'Charles', 'Michel', 'François', 'Baptiste',
      'Nazon', 'Pierrot', 'Étienne', 'Placide', 'Arcus', 'Alcéus', 'Adé', 'Saba',
    ],
  },
  japan: {
    firstNames: [
      'Haruto', 'Ren', 'Sota', 'Yuto', 'Kaito', 'Riku', 'Takumi', 'Takefusa',
      'Daichi', 'Kaoru', 'Wataru', 'Keito', 'Ao', 'Ayase', 'Ritsu', 'Koki',
      'Hiroki', 'Shuto', 'Yuki', 'Ryota', 'Kenta', 'Sho', 'Daiki', 'Sora',
      'Tsubasa', 'Hayato', 'Shinji', 'Kota', 'Kazuki', 'Naoki',
    ],
    lastNames: [
      'Sato', 'Suzuki', 'Takahashi', 'Tanaka', 'Watanabe', 'Ito', 'Yamamoto', 'Nakamura',
      'Kobayashi', 'Kato', 'Yoshida', 'Yamada', 'Sasaki', 'Yamaguchi', 'Saito', 'Matsumoto',
      'Kubo', 'Mitoma', 'Kamada', 'Endo', 'Doan', 'Tomiyasu', 'Ueda', 'Fujimoto',
      'Hasegawa', 'Okada', 'Shimizu', 'Morita', 'Nakajima', 'Honda',
    ],
  },
  korea: {
    firstNames: [
      'Min-jae', 'Heung-min', 'Kang-in', 'Hee-chan', 'In-beom', 'Jae-sung', 'Gue-sung', 'Hyun-jun',
      'Seung-ho', 'Jun-ho', 'Ji-sung', 'Dong-hyuk', 'Tae-hwan', 'Sung-jin', 'Woo-yeong', 'Hyeon-woo',
      'Young-gwon', 'Do-hyun', 'Min-hyuk', 'Jin-su', 'Yeong-jae', 'Si-woo', 'Dae-han', 'Joon-hyuk',
    ],
    lastNames: [
      'Kim', 'Lee', 'Park', 'Choi', 'Jung', 'Kang', 'Cho', 'Yoon',
      'Jang', 'Lim', 'Han', 'Oh', 'Seo', 'Shin', 'Kwon', 'Hwang',
      'Ahn', 'Song', 'Jeon', 'Hong', 'Yoo', 'Ko', 'Moon', 'Yang',
    ],
  },
  china: {
    firstNames: [
      'Wei', 'Lei', 'Jun', 'Tao', 'Hao', 'Yu', 'Xiang', 'Yang',
      'Peng', 'Jian', 'Ming', 'Feng', 'Bin', 'Bo', 'Zhe', 'Chen',
      'Yuning', 'Shihao', 'Aiguo', 'Tianyi', 'Zhenyu', 'Haoyang', 'Jiawei', 'Linpeng',
    ],
    lastNames: [
      'Wang', 'Li', 'Zhang', 'Liu', 'Chen', 'Yang', 'Huang', 'Zhao',
      'Wu', 'Zhou', 'Xu', 'Sun', 'Ma', 'Zhu', 'Hu', 'Guo',
      'He', 'Lin', 'Gao', 'Luo', 'Zheng', 'Xie', 'Song', 'Tang',
    ],
  },
  arabic: {
    firstNames: [
      'Salem', 'Yasser', 'Firas', 'Hassan', 'Khalid', 'Fahad', 'Omar', 'Ali',
      'Mohammed', 'Ahmed', 'Youssef', 'Karim', 'Sami', 'Nasser', 'Tariq', 'Walid',
      'Ziyad', 'Abdullah', 'Sultan', 'Bader', 'Majed', 'Nawaf', 'Hamad', 'Saad',
      'Rami', 'Bilal', 'Amir', 'Marwan', 'Mostafa', 'Hossam',
    ],
    lastNames: [
      'Al-Dawsari', 'Al-Qahtani', 'Al-Shahrani', 'Al-Harbi', 'Al-Ghamdi', 'Al-Buraikan',
      'Al-Shehri', 'Al-Malki', 'Al-Otaibi', 'Al-Dosari', 'Hassan', 'Mansour', 'Saeed', 'Ibrahim',
      'Khalil', 'Darwish', 'Haddad', 'Saleh', 'Farouk', 'Nasser', 'Al-Sulaiti', 'Afif',
      'Mabkhout', 'Al-Hammadi', 'Hussein', 'Kadhim', 'Al-Rashid', 'Kamel', 'Ashour', 'Tawfik',
    ],
  },
  maghreb: {
    firstNames: [
      'Achraf', 'Youssef', 'Hakim', 'Sofyan', 'Riyad', 'Ismaël', 'Azzedine', 'Amine',
      'Nassim', 'Mehdi', 'Yassine', 'Brahim', 'Bilal', 'Ramy', 'Hicham', 'Karim',
      'Aïssa', 'Anis', 'Saïd', 'Badr', 'Elyes', 'Seifeddine', 'Farès', 'Oussama',
    ],
    lastNames: [
      'Hakimi', 'En-Nesyri', 'Ziyech', 'Amrabat', 'Bounou', 'Ounahi', 'Mazraoui', 'Aguerd',
      'Mahrez', 'Bennacer', 'Bensebaini', 'Aït-Nouri', 'Mandi', 'Slimani', 'Msakni', 'Skhiri',
      'Khazri', 'Bronn', 'Benali', 'Bouzid', 'Khelifi', 'Cherif', 'Tahri', 'Boulahrouz',
    ],
  },
  iran: {
    firstNames: [
      'Mehdi', 'Sardar', 'Alireza', 'Saman', 'Amir', 'Saeid', 'Milad', 'Shoja',
      'Hossein', 'Majid', 'Ramin', 'Omid', 'Farhad', 'Javad', 'Reza', 'Mohammad',
      'Ali', 'Kaveh', 'Shahab', 'Payam',
    ],
    lastNames: [
      'Taremi', 'Azmoun', 'Jahanbakhsh', 'Ghoddos', 'Beiranvand', 'Ezatolahi',
      'Mohammadi', 'Hosseini', 'Khalilzadeh', 'Rezaeian', 'Ansarifard', 'Karimi',
      'Nourafkan', 'Mohebi', 'Ghayedi', 'Daei', 'Rahmati', 'Shojaei', 'Nekounam', 'Torabi',
    ],
  },
  central_asia: {
    firstNames: [
      'Eldor', 'Abbosbek', 'Oston', 'Jaloliddin', 'Husniddin', 'Abdukodir', 'Odil', 'Timur',
      'Sardor', 'Aziz', 'Doston', 'Shakhboz', 'Rustam', 'Otabek', 'Farrukh', 'Jasur',
    ],
    lastNames: [
      'Shomurodov', 'Fayzullaev', 'Urunov', 'Masharipov', 'Khusanov', 'Aliqulov',
      'Ashurmatov', 'Hamrobekov', 'Shukurov', 'Khamdamov', 'Sayfiyev', 'Alijonov',
      'Ismailov', 'Ahmedov', 'Karimov', 'Tursunov',
    ],
  },
  southeast_asia: {
    firstNames: [
      'Chanathip', 'Teerasil', 'Supachai', 'Suphanat', 'Theerathon', 'Sarach', 'Nattapon', 'Worachit',
      'Arif', 'Faisal', 'Dion', 'Safawi', 'Syafiq', 'Nguyen', 'Quang', 'Hoang',
      'Tien', 'Van', 'Duy', 'Tuan', 'Minh', 'Duc', 'Khai', 'Somchai',
    ],
    lastNames: [
      'Songkrasin', 'Dangda', 'Jaided', 'Mueanta', 'Bunmathan', 'Yooyen', 'Supachok', 'Promrak',
      'Aiman', 'Halim', 'Cools', 'Rasid', 'Ahmad', 'Hai', 'Duc', 'Linh',
      'Toan', 'Manh', 'Hung', 'Anh', 'Phuong', 'Srisai', 'Khamdee', 'Wongsa',
    ],
  },
  india: {
    firstNames: [
      'Sunil', 'Sandesh', 'Gurpreet', 'Anirudh', 'Lallianzuala', 'Manvir', 'Liston', 'Sahal',
      'Akash', 'Aakash', 'Nikhil', 'Rohan', 'Arjun', 'Vikram', 'Rahul', 'Prakash',
      'Karan', 'Deepak', 'Aryan', 'Dev',
    ],
    lastNames: [
      'Chhetri', 'Jhingan', 'Singh', 'Thapa', 'Chhangte', 'Colaco', 'Samad', 'Mishra',
      'Patel', 'Sharma', 'Kumar', 'Nair', 'Das', 'Bose', 'Verma', 'Yadav',
      'Rao', 'Reddy', 'Kulkarni', 'Choudhary',
    ],
  },
  west_africa_anglo: {
    firstNames: [
      'Victor', 'Ademola', 'Kelechi', 'Samuel', 'Wilfred', 'Alex', 'Taiwo', 'Calvin',
      'Mohammed', 'Thomas', 'Jordan', 'Abdul', 'Gideon', 'Kwame', 'Kofi', 'Yaw',
      'Chukwueze', 'Emeka', 'Chidi', 'Tunde', 'Sadiq', 'Umar', 'Ibrahim', 'Daniel',
    ],
    lastNames: [
      'Osimhen', 'Lookman', 'Iheanacho', 'Ndidi', 'Iwobi', 'Awoniyi', 'Bassey', 'Aina',
      'Kudus', 'Partey', 'Ayew', 'Semenyo', 'Mensah', 'Boateng', 'Appiah', 'Owusu',
      'Osei', 'Balogun', 'Musa', 'Okonkwo', 'Eze', 'Chukwu', 'Adeyemi', 'Asamoah',
    ],
  },
  west_africa_franco: {
    firstNames: [
      'Sadio', 'Ismaïla', 'Kalidou', 'Pape', 'Edouard', 'Boulaye', 'Iliman', 'Habib',
      'Franck', 'Sébastien', 'Nicolas', 'Oumar', 'Moussa', 'Cheikhou', 'Amadou', 'Sekou',
      'Yves', 'André', 'Samuel', 'Bryan', 'Eric', 'Karl', 'Chancel', 'Yoane',
    ],
    lastNames: [
      'Mané', 'Sarr', 'Koulibaly', 'Gueye', 'Mendy', 'Dia', 'Ndiaye', 'Diallo',
      'Kessié', 'Haller', 'Pépé', 'Sangare', 'Fofana', 'Kossounou', 'Bissouma', 'Traoré',
      'Haidara', 'Onana', 'Anguissa', 'Mbeumo', 'Mbemba', 'Wissa', 'Camara', 'Kouyaté',
    ],
  },
  southern_east_africa: {
    firstNames: [
      'Percy', 'Themba', 'Ronwen', 'Lyle', 'Teboho', 'Siyabonga', 'Thabo', 'Sipho',
      'Kagiso', 'Bongani', 'Mbwana', 'Simon', 'Feisal', 'Ally', 'Kelvin', 'David',
      'Tshiamo', 'Mpho', 'Kabelo', 'Junior',
    ],
    lastNames: [
      'Tau', 'Zwane', 'Williams', 'Foster', 'Mokoena', 'Mudau', 'Dlamini', 'Nkosi',
      'Mahlangu', 'Khumalo', 'Modise', 'Mokoena', 'Samatta', 'Msuva', 'Salum', 'John',
      'Banda', 'Mwangi', 'Phiri', 'Ndlovu',
    ],
  },
  lusophone_africa: {
    firstNames: [
      'Zito', 'Gelson', 'Mabululu', 'Fredy', 'Clinton', 'Bastos', 'Reinildo', 'Geny',
      'Mexer', 'Domingues', 'Edson', 'Nélson', 'Valdemar', 'Kelson', 'Hélder', 'Bruno',
      'Mateus', 'Cláudio', 'Fábio', 'Tiago',
    ],
    lastNames: [
      'Luvumbo', 'Dala', 'Mata', 'Quissanga', 'Nunes', 'Mandava', 'Catamo', 'Pelembe',
      'Domingos', 'Silva', 'Fernandes', 'Santos', 'Neto', 'Cipriano', 'Lopes', 'Mendes',
      'Tavares', 'Almeida', 'Gomes', 'Bento',
    ],
  },
  pacific_islands: {
    firstNames: [
      'Roy', 'Chris', 'Kosta', 'Liberato', 'Tommy', 'Micah', 'Raphael', 'Brian',
      'Teaonui', 'Roonui', 'Alvin', 'Matai', 'Sione', 'Viliami', 'Manu', 'Tui',
    ],
    lastNames: [
      'Krishna', 'Kaltak', 'Barbarouses', 'Cacace', 'Lea’i', 'Tehau', 'Tamaui', 'Taufa',
      'Tuivaga', 'Naidu', 'Waqa', 'Ravu', 'Tuitama', 'Wai', 'Maea', 'Nuku',
    ],
  },
};

const COUNTRY_PROFILES: Record<string, CountryProfile> = {
  // South America
  brasil: {
    nationality: 'Brasil',
    poolKey: 'brazil',
    cities: ['São Paulo-SP', 'Rio de Janeiro-RJ', 'Belo Horizonte-MG', 'Porto Alegre-RS', 'Curitiba-PR', 'Salvador-BA', 'Recife-PE', 'Fortaleza-CE', 'Goiânia-GO', 'Belém-PA'],
    neighbors: ['argentina', 'uruguai', 'paraguai', 'colombia'],
  },
  argentina: {
    nationality: 'Argentina',
    poolKey: 'argentina_uruguay',
    cities: ['Buenos Aires', 'Rosário', 'Córdoba', 'La Plata', 'Mendoza', 'Avellaneda', 'Mar del Plata', 'Santa Fe', 'Tucumán', 'Lanús'],
    neighbors: ['uruguai', 'chile', 'paraguai', 'brasil'],
  },
  uruguai: {
    nationality: 'Uruguai',
    poolKey: 'argentina_uruguay',
    cities: ['Montevidéu', 'Salto', 'Paysandú', 'Maldonado', 'Rivera', 'Canelones', 'Las Piedras'],
    neighbors: ['argentina', 'brasil', 'paraguai'],
  },
  chile: {
    nationality: 'Chile',
    poolKey: 'hispanic_latam',
    cities: ['Santiago', 'Valparaíso', 'Viña del Mar', 'Concepción', 'La Serena', 'Antofagasta', 'Temuco', 'Rancagua'],
    neighbors: ['argentina', 'peru', 'bolivia'],
  },
  colombia: {
    nationality: 'Colômbia',
    poolKey: 'hispanic_latam',
    cities: ['Bogotá', 'Medellín', 'Cali', 'Barranquilla', 'Cartagena', 'Bucaramanga', 'Pereira', 'Manizales'],
    neighbors: ['venezuela', 'equador', 'peru', 'brasil'],
  },
  equador: {
    nationality: 'Equador',
    poolKey: 'hispanic_latam',
    cities: ['Quito', 'Guayaquil', 'Cuenca', 'Manta', 'Ambato', 'Machala', 'Santo Domingo'],
    neighbors: ['colombia', 'peru'],
  },
  paraguai: {
    nationality: 'Paraguai',
    poolKey: 'hispanic_latam',
    cities: ['Assunção', 'Ciudad del Este', 'Luque', 'San Lorenzo', 'Encarnación', 'Lambaré'],
    neighbors: ['argentina', 'brasil', 'bolivia'],
  },
  peru: {
    nationality: 'Peru',
    poolKey: 'hispanic_latam',
    cities: ['Lima', 'Arequipa', 'Trujillo', 'Callao', 'Cusco', 'Chiclayo', 'Piura'],
    neighbors: ['equador', 'colombia', 'chile', 'bolivia'],
  },
  bolivia: {
    nationality: 'Bolívia',
    poolKey: 'hispanic_latam',
    cities: ['La Paz', 'Santa Cruz', 'Cochabamba', 'El Alto', 'Sucre', 'Oruro', 'Tarija'],
    neighbors: ['peru', 'paraguai', 'chile', 'argentina'],
  },
  venezuela: {
    nationality: 'Venezuela',
    poolKey: 'hispanic_latam',
    cities: ['Caracas', 'Maracaibo', 'Valencia', 'Barquisimeto', 'Maracay', 'Puerto La Cruz', 'San Cristóbal'],
    neighbors: ['colombia', 'brasil'],
  },

  // North, Central America & Caribbean
  'estados unidos': {
    nationality: 'Estados Unidos',
    poolKey: 'usa_canada_oceania',
    cities: ['Los Angeles', 'New York', 'Chicago', 'Houston', 'Miami', 'Atlanta', 'Dallas', 'Seattle', 'Philadelphia', 'Orlando'],
    neighbors: ['canada', 'mexico', 'jamaica'],
  },
  canada: {
    nationality: 'Canadá',
    poolKey: 'usa_canada_oceania',
    cities: ['Toronto', 'Vancouver', 'Montreal', 'Calgary', 'Ottawa', 'Edmonton', 'Winnipeg'],
    neighbors: ['estados unidos', 'jamaica', 'haiti'],
  },
  mexico: {
    nationality: 'México',
    poolKey: 'mexico_central',
    cities: ['Cidade do México', 'Guadalajara', 'Monterrey', 'Puebla', 'Tijuana', 'León', 'Toluca', 'Pachuca', 'Querétaro'],
    neighbors: ['estados unidos', 'guatemala', 'honduras', 'costa rica'],
  },
  'costa rica': {
    nationality: 'Costa Rica',
    poolKey: 'mexico_central',
    cities: ['San José', 'Alajuela', 'Heredia', 'Cartago', 'Puntarenas', 'Limón'],
    neighbors: ['panama', 'honduras', 'mexico'],
  },
  'el salvador': {
    nationality: 'El Salvador',
    poolKey: 'mexico_central',
    cities: ['San Salvador', 'Santa Ana', 'San Miguel', 'Soyapango', 'Sonsonate'],
    neighbors: ['guatemala', 'honduras', 'mexico'],
  },
  guatemala: {
    nationality: 'Guatemala',
    poolKey: 'mexico_central',
    cities: ['Cidade da Guatemala', 'Quetzaltenango', 'Antigua', 'Mixco', 'Escuintla'],
    neighbors: ['mexico', 'el salvador', 'honduras'],
  },
  honduras: {
    nationality: 'Honduras',
    poolKey: 'mexico_central',
    cities: ['Tegucigalpa', 'San Pedro Sula', 'La Ceiba', 'Choluteca', 'Comayagua'],
    neighbors: ['el salvador', 'guatemala', 'costa rica'],
  },
  panama: {
    nationality: 'Panamá',
    poolKey: 'mexico_central',
    cities: ['Cidade do Panamá', 'Colón', 'David', 'San Miguelito', 'La Chorrera'],
    neighbors: ['costa rica', 'colombia'],
  },
  jamaica: {
    nationality: 'Jamaica',
    poolKey: 'caribbean_anglo',
    cities: ['Kingston', 'Montego Bay', 'Spanish Town', 'Portmore', 'Mandeville'],
    neighbors: ['trinidad e tobago', 'estados unidos', 'inglaterra'],
  },
  'trinidad e tobago': {
    nationality: 'Trinidad e Tobago',
    poolKey: 'caribbean_anglo',
    cities: ['Port of Spain', 'San Fernando', 'Chaguanas', 'Arima'],
    neighbors: ['jamaica', 'venezuela'],
  },
  haiti: {
    nationality: 'Haiti',
    poolKey: 'caribbean_francophone',
    cities: ['Porto Príncipe', 'Cap-Haïtien', 'Gonaïves', 'Les Cayes'],
    neighbors: ['republica dominicana', 'jamaica', 'franca'],
  },
  'republica dominicana': {
    nationality: 'República Dominicana',
    poolKey: 'mexico_central',
    cities: ['Santo Domingo', 'Santiago', 'La Romana', 'San Pedro de Macorís'],
    neighbors: ['haiti', 'mexico', 'venezuela'],
  },

  // Europe
  inglaterra: {
    nationality: 'Inglaterra',
    poolKey: 'england',
    cities: ['Londres', 'Manchester', 'Liverpool', 'Birmingham', 'Leeds', 'Sheffield', 'Bristol', 'Newcastle', 'Nottingham', 'Brighton', 'Leicester', 'Southampton'],
    neighbors: ['escocia', 'pais de gales', 'irlanda'],
  },
  escocia: {
    nationality: 'Escócia',
    poolKey: 'scotland',
    cities: ['Glasgow', 'Edimburgo', 'Aberdeen', 'Dundee', 'Inverness', 'Stirling'],
    neighbors: ['inglaterra', 'irlanda', 'pais de gales'],
  },
  'pais de gales': {
    nationality: 'País de Gales',
    poolKey: 'wales',
    cities: ['Cardiff', 'Swansea', 'Wrexham', 'Newport', 'Bangor'],
    neighbors: ['inglaterra', 'irlanda', 'escocia'],
  },
  irlanda: {
    nationality: 'Irlanda',
    poolKey: 'ireland',
    cities: ['Dublin', 'Cork', 'Limerick', 'Galway', 'Waterford', 'Drogheda'],
    neighbors: ['inglaterra', 'escocia', 'pais de gales'],
  },
  espanha: {
    nationality: 'Espanha',
    poolKey: 'spain',
    cities: ['Madri', 'Barcelona', 'Sevilha', 'Valência', 'Bilbao', 'Málaga', 'Zaragoza', 'Vigo', 'San Sebastián', 'Corunha', 'Elche', 'Getafe'],
    neighbors: ['portugal', 'franca', 'argentina'],
  },
  portugal: {
    nationality: 'Portugal',
    poolKey: 'portugal',
    cities: ['Lisboa', 'Porto', 'Braga', 'Guimarães', 'Coimbra', 'Faro', 'Aveiro', 'Setúbal', 'Funchal', 'Évora'],
    neighbors: ['espanha', 'brasil', 'angola', 'mocambique'],
  },
  italia: {
    nationality: 'Itália',
    poolKey: 'italy',
    cities: ['Milão', 'Roma', 'Turim', 'Nápoles', 'Florença', 'Bolonha', 'Gênova', 'Verona', 'Bérgamo', 'Palermo', 'Bari', 'Cagliari'],
    neighbors: ['suica', 'franca', 'croacia', 'argentina'],
  },
  franca: {
    nationality: 'França',
    poolKey: 'france',
    cities: ['Paris', 'Marselha', 'Lyon', 'Lille', 'Toulouse', 'Nice', 'Rennes', 'Nantes', 'Bordeaux', 'Estrasburgo', 'Lens', 'Montpellier'],
    neighbors: ['belgica', 'senegal', 'marrocos', 'argelia'],
  },
  alemanha: {
    nationality: 'Alemanha',
    poolKey: 'germany',
    cities: ['Munique', 'Berlim', 'Dortmund', 'Hamburgo', 'Colônia', 'Frankfurt', 'Stuttgart', 'Leipzig', 'Bremen', 'Düsseldorf', 'Hannover', 'Nuremberg'],
    neighbors: ['austria', 'suica', 'holanda', 'turquia'],
  },
  austria: {
    nationality: 'Áustria',
    poolKey: 'germany',
    cities: ['Viena', 'Salzburgo', 'Graz', 'Linz', 'Innsbruck', 'Klagenfurt'],
    neighbors: ['alemanha', 'suica', 'hungria', 'croacia'],
  },
  suica: {
    nationality: 'Suíça',
    poolKey: 'germany',
    cities: ['Zurique', 'Basileia', 'Genebra', 'Berna', 'Lausanne', 'Lucerna'],
    neighbors: ['alemanha', 'franca', 'italia', 'austria'],
  },
  holanda: {
    nationality: 'Holanda',
    poolKey: 'netherlands',
    cities: ['Amsterdã', 'Roterdã', 'Eindhoven', 'Utrecht', 'Groningen', 'Haia', 'Arnhem', 'Enschede', 'Alkmaar', 'Nijmegen'],
    neighbors: ['belgica', 'alemanha'],
  },
  'paises baixos': {
    nationality: 'Holanda',
    poolKey: 'netherlands',
    cities: ['Amsterdã', 'Roterdã', 'Eindhoven', 'Utrecht', 'Groningen', 'Haia', 'Arnhem', 'Enschede', 'Alkmaar', 'Nijmegen'],
    neighbors: ['belgica', 'alemanha'],
  },
  belgica: {
    nationality: 'Bélgica',
    poolKey: 'belgium',
    cities: ['Bruxelas', 'Antuérpia', 'Gante', 'Bruges', 'Liège', 'Charleroi', 'Leuven'],
    neighbors: ['holanda', 'franca', 'rd congo'],
  },
  dinamarca: {
    nationality: 'Dinamarca',
    poolKey: 'nordic',
    cities: ['Copenhague', 'Aarhus', 'Odense', 'Aalborg', 'Herning', 'Brøndby'],
    neighbors: ['suecia', 'noruega', 'alemanha'],
  },
  noruega: {
    nationality: 'Noruega',
    poolKey: 'nordic',
    cities: ['Oslo', 'Bergen', 'Trondheim', 'Stavanger', 'Bodø', 'Molde'],
    neighbors: ['suecia', 'dinamarca'],
  },
  suecia: {
    nationality: 'Suécia',
    poolKey: 'nordic',
    cities: ['Estocolmo', 'Gotemburgo', 'Malmö', 'Uppsala', 'Solna', 'Norrköping'],
    neighbors: ['noruega', 'dinamarca'],
  },
  polonia: {
    nationality: 'Polônia',
    poolKey: 'slavic_west',
    cities: ['Varsóvia', 'Cracóvia', 'Poznań', 'Wrocław', 'Gdańsk', 'Łódź', 'Katowice'],
    neighbors: ['republica tcheca', 'eslovaquia', 'ucrania', 'alemanha'],
  },
  'republica tcheca': {
    nationality: 'República Tcheca',
    poolKey: 'slavic_west',
    cities: ['Praga', 'Brno', 'Ostrava', 'Plzeň', 'Liberec', 'Olomouc'],
    neighbors: ['eslovaquia', 'polonia', 'austria'],
  },
  eslovaquia: {
    nationality: 'Eslováquia',
    poolKey: 'slavic_west',
    cities: ['Bratislava', 'Košice', 'Žilina', 'Trnava', 'Nitra'],
    neighbors: ['republica tcheca', 'polonia', 'hungria'],
  },
  eslovenia: {
    nationality: 'Eslovênia',
    poolKey: 'balkan',
    cities: ['Liubliana', 'Maribor', 'Celje', 'Koper', 'Kranj'],
    neighbors: ['croacia', 'austria', 'italia'],
  },
  croacia: {
    nationality: 'Croácia',
    poolKey: 'balkan',
    cities: ['Zagreb', 'Split', 'Rijeka', 'Osijek', 'Zadar', 'Pula'],
    neighbors: ['servia', 'eslovenia', 'austria'],
  },
  servia: {
    nationality: 'Sérvia',
    poolKey: 'balkan',
    cities: ['Belgrado', 'Novi Sad', 'Niš', 'Kragujevac', 'Subotica'],
    neighbors: ['croacia', 'hungria', 'romenia'],
  },
  hungria: {
    nationality: 'Hungria',
    poolKey: 'hungary',
    cities: ['Budapeste', 'Debrecen', 'Szeged', 'Győr', 'Pécs', 'Miskolc'],
    neighbors: ['austria', 'eslovaquia', 'romenia', 'servia'],
  },
  romenia: {
    nationality: 'Romênia',
    poolKey: 'romania',
    cities: ['Bucareste', 'Cluj-Napoca', 'Timișoara', 'Iași', 'Craiova', 'Constanța'],
    neighbors: ['hungria', 'servia', 'ucrania'],
  },
  grecia: {
    nationality: 'Grécia',
    poolKey: 'greece',
    cities: ['Atenas', 'Salônica', 'Pireu', 'Patras', 'Heraklion', 'Lárissa'],
    neighbors: ['turquia', 'servia', 'italia'],
  },
  turquia: {
    nationality: 'Turquia',
    poolKey: 'turkey',
    cities: ['Istambul', 'Ancara', 'Izmir', 'Bursa', 'Trabzon', 'Antalya', 'Adana', 'Konya'],
    neighbors: ['grecia', 'georgia', 'alemanha'],
  },
  ucrania: {
    nationality: 'Ucrânia',
    poolKey: 'east_slavic',
    cities: ['Kiev', 'Lviv', 'Kharkiv', 'Odessa', 'Dnipro', 'Donetsk'],
    neighbors: ['polonia', 'romenia', 'georgia'],
  },
  russia: {
    nationality: 'Rússia',
    poolKey: 'east_slavic',
    cities: ['Moscou', 'São Petersburgo', 'Kazan', 'Krasnodar', 'Sochi', 'Ecaterimburgo', 'Rostov'],
    neighbors: ['georgia', 'uzbequistao', 'servia'],
  },
  georgia: {
    nationality: 'Geórgia',
    poolKey: 'georgia',
    cities: ['Tbilisi', 'Batumi', 'Kutaisi', 'Rustavi', 'Gori'],
    neighbors: ['turquia', 'ucrania', 'russia'],
  },

  // Asia
  japao: {
    nationality: 'Japão',
    poolKey: 'japan',
    cities: ['Tóquio', 'Osaka', 'Yokohama', 'Nagoya', 'Kobe', 'Fukuoka', 'Sapporo', 'Hiroshima', 'Kawasaki', 'Kyoto', 'Sendai'],
    neighbors: ['coreia do sul', 'australia'],
  },
  'coreia do sul': {
    nationality: 'Coreia do Sul',
    poolKey: 'korea',
    cities: ['Seul', 'Busan', 'Incheon', 'Daegu', 'Daejeon', 'Gwangju', 'Ulsan', 'Suwon', 'Jeonju'],
    neighbors: ['japao', 'china'],
  },
  china: {
    nationality: 'China',
    poolKey: 'china',
    cities: ['Xangai', 'Pequim', 'Guangzhou', 'Shenzhen', 'Chengdu', 'Wuhan', 'Shandong', 'Tianjin', 'Hangzhou', 'Dalian'],
    neighbors: ['coreia do sul', 'japao', 'vietna'],
  },
  'arabia saudita': {
    nationality: 'Arábia Saudita',
    poolKey: 'arabic',
    cities: ['Riad', 'Jidá', 'Dammam', 'Meca', 'Medina', 'Khobar', 'Abha', 'Buraidah'],
    neighbors: ['emirados arabes unidos', 'catar', 'bahrein', 'egito'],
  },
  'emirados arabes unidos': {
    nationality: 'Emirados Árabes Unidos',
    poolKey: 'arabic',
    cities: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Al Ain', 'Ajman'],
    neighbors: ['arabia saudita', 'catar', 'bahrein'],
  },
  catar: {
    nationality: 'Catar',
    poolKey: 'arabic',
    cities: ['Doha', 'Al Rayyan', 'Al Wakrah', 'Al Khor', 'Lusail'],
    neighbors: ['arabia saudita', 'emirados arabes unidos', 'bahrein'],
  },
  bahrein: {
    nationality: 'Bahrein',
    poolKey: 'arabic',
    cities: ['Manama', 'Riffa', 'Muharraq', 'Isa Town'],
    neighbors: ['arabia saudita', 'catar', 'emirados arabes unidos'],
  },
  iraque: {
    nationality: 'Iraque',
    poolKey: 'arabic',
    cities: ['Bagdá', 'Basra', 'Erbil', 'Najaf', 'Karbala', 'Mosul'],
    neighbors: ['ira', 'arabia saudita', 'catar'],
  },
  ira: {
    nationality: 'Irã',
    poolKey: 'iran',
    cities: ['Teerã', 'Isfahan', 'Mashhad', 'Tabriz', 'Shiraz', 'Ahvaz'],
    neighbors: ['iraque', 'uzbequistao', 'catar'],
  },
  uzbequistao: {
    nationality: 'Uzbequistão',
    poolKey: 'central_asia',
    cities: ['Tashkent', 'Samarcanda', 'Bukhara', 'Namangan', 'Fergana', 'Andijan'],
    neighbors: ['ira', 'russia'],
  },
  tailandia: {
    nationality: 'Tailândia',
    poolKey: 'southeast_asia',
    cities: ['Bangkok', 'Chiang Mai', 'Buriram', 'Chonburi', 'Muang Thong', 'Pathum Thani'],
    neighbors: ['malasia', 'vietna', 'japao'],
  },
  vietna: {
    nationality: 'Vietnã',
    poolKey: 'southeast_asia',
    cities: ['Hanói', 'Ho Chi Minh', 'Da Nang', 'Hai Phong', 'Binh Duong'],
    neighbors: ['tailandia', 'malasia', 'china'],
  },
  malasia: {
    nationality: 'Malásia',
    poolKey: 'southeast_asia',
    cities: ['Kuala Lumpur', 'Johor Bahru', 'Penang', 'Shah Alam', 'Selangor'],
    neighbors: ['tailandia', 'vietna'],
  },
  india: {
    nationality: 'Índia',
    poolKey: 'india',
    cities: ['Mumbai', 'Nova Délhi', 'Calcutá', 'Bengaluru', 'Chennai', 'Goa', 'Hyderabad', 'Kochi'],
    neighbors: ['tailandia', 'malasia'],
  },

  // Africa
  egito: {
    nationality: 'Egito',
    poolKey: 'arabic',
    cities: ['Cairo', 'Alexandria', 'Gizé', 'Port Said', 'Suez', 'Mansoura', 'Ismaília'],
    neighbors: ['marrocos', 'tunisia', 'sudao', 'argelia'],
  },
  marrocos: {
    nationality: 'Marrocos',
    poolKey: 'maghreb',
    cities: ['Casablanca', 'Rabat', 'Marrakech', 'Tânger', 'Fez', 'Agadir', 'Berkane'],
    neighbors: ['argelia', 'tunisia', 'egito', 'franca'],
  },
  argelia: {
    nationality: 'Argélia',
    poolKey: 'maghreb',
    cities: ['Argel', 'Orã', 'Constantine', 'Tizi Ouzou', 'Sétif', 'Annaba'],
    neighbors: ['marrocos', 'tunisia', 'egito'],
  },
  tunisia: {
    nationality: 'Tunísia',
    poolKey: 'maghreb',
    cities: ['Túnis', 'Sfax', 'Sousse', 'Monastir', 'Bizerte'],
    neighbors: ['argelia', 'marrocos', 'egito'],
  },
  sudao: {
    nationality: 'Sudão',
    poolKey: 'arabic',
    cities: ['Cartum', 'Omdurman', 'Port Sudan', 'Kassala'],
    neighbors: ['egito', 'tanzania'],
  },
  'africa do sul': {
    nationality: 'África do Sul',
    poolKey: 'southern_east_africa',
    cities: ['Joanesburgo', 'Cidade do Cabo', 'Pretória', 'Durban', 'Soweto', 'Port Elizabeth'],
    neighbors: ['mocambique', 'angola', 'tanzania'],
  },
  nigeria: {
    nationality: 'Nigéria',
    poolKey: 'west_africa_anglo',
    cities: ['Lagos', 'Abuja', 'Kano', 'Port Harcourt', 'Ibadan', 'Enugu', 'Aba'],
    neighbors: ['gana', 'camaroes', 'senegal', 'costa do marfim'],
  },
  gana: {
    nationality: 'Gana',
    poolKey: 'west_africa_anglo',
    cities: ['Acra', 'Kumasi', 'Tamale', 'Sekondi-Takoradi', 'Cape Coast'],
    neighbors: ['nigeria', 'costa do marfim', 'senegal'],
  },
  senegal: {
    nationality: 'Senegal',
    poolKey: 'west_africa_franco',
    cities: ['Dacar', 'Thiès', 'Saint-Louis', 'Touba', 'Kaolack', 'Ziguinchor'],
    neighbors: ['mali', 'costa do marfim', 'marrocos'],
  },
  mali: {
    nationality: 'Mali',
    poolKey: 'west_africa_franco',
    cities: ['Bamako', 'Sikasso', 'Mopti', 'Ségou', 'Kayes'],
    neighbors: ['senegal', 'costa do marfim', 'argelia'],
  },
  'costa do marfim': {
    nationality: 'Costa do Marfim',
    poolKey: 'west_africa_franco',
    cities: ['Abidjan', 'Yamoussoukro', 'Bouaké', 'San-Pédro', 'Daloa'],
    neighbors: ['gana', 'senegal', 'mali', 'camaroes'],
  },
  camaroes: {
    nationality: 'Camarões',
    poolKey: 'west_africa_franco',
    cities: ['Yaoundé', 'Douala', 'Garoua', 'Bafoussam', 'Limbe'],
    neighbors: ['nigeria', 'rd congo', 'costa do marfim'],
  },
  'rd congo': {
    nationality: 'RD Congo',
    poolKey: 'west_africa_franco',
    cities: ['Kinshasa', 'Lubumbashi', 'Mbuji-Mayi', 'Kisangani', 'Goma'],
    neighbors: ['angola', 'camaroes', 'tanzania'],
  },
  angola: {
    nationality: 'Angola',
    poolKey: 'lusophone_africa',
    cities: ['Luanda', 'Benguela', 'Lobito', 'Huambo', 'Lubango', 'Cabinda'],
    neighbors: ['rd congo', 'mocambique', 'portugal'],
  },
  mocambique: {
    nationality: 'Moçambique',
    poolKey: 'lusophone_africa',
    cities: ['Maputo', 'Beira', 'Nampula', 'Matola', 'Chimoio'],
    neighbors: ['africa do sul', 'angola', 'tanzania'],
  },
  tanzania: {
    nationality: 'Tanzânia',
    poolKey: 'southern_east_africa',
    cities: ['Dar es Salaam', 'Arusha', 'Mwanza', 'Dodoma', 'Zanzibar'],
    neighbors: ['mocambique', 'rd congo', 'africa do sul'],
  },

  // Oceania
  australia: {
    nationality: 'Austrália',
    poolKey: 'usa_canada_oceania',
    cities: ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide', 'Gold Coast', 'Canberra'],
    neighbors: ['nova zelandia', 'japao'],
  },
  'nova zelandia': {
    nationality: 'Nova Zelândia',
    poolKey: 'usa_canada_oceania',
    cities: ['Auckland', 'Wellington', 'Christchurch', 'Hamilton', 'Dunedin'],
    neighbors: ['australia', 'fiji'],
  },
  fiji: {
    nationality: 'Fiji',
    poolKey: 'pacific_islands',
    cities: ['Suva', 'Lautoka', 'Nadi', 'Ba'],
    neighbors: ['nova zelandia', 'samoa', 'vanuatu'],
  },
  'ilhas cook': {
    nationality: 'Ilhas Cook',
    poolKey: 'pacific_islands',
    cities: ['Avarua', 'Arorangi', 'Matavera'],
    neighbors: ['nova zelandia', 'taiti'],
  },
  'ilhas salomao': {
    nationality: 'Ilhas Salomão',
    poolKey: 'pacific_islands',
    cities: ['Honiara', 'Gizo', 'Auki'],
    neighbors: ['papua-nova guine', 'vanuatu', 'fiji'],
  },
  'nova caledonia': {
    nationality: 'Nova Caledônia',
    poolKey: 'pacific_islands',
    cities: ['Nouméa', 'Dumbéa', 'Mont-Dore'],
    neighbors: ['vanuatu', 'fiji', 'franca'],
  },
  'papua-nova guine': {
    nationality: 'Papua-Nova Guiné',
    poolKey: 'pacific_islands',
    cities: ['Port Moresby', 'Lae', 'Mount Hagen'],
    neighbors: ['ilhas salomao', 'australia'],
  },
  samoa: {
    nationality: 'Samoa',
    poolKey: 'pacific_islands',
    cities: ['Apia', 'Salelologa', 'Vaitele'],
    neighbors: ['fiji', 'nova zelandia'],
  },
  taiti: {
    nationality: 'Taiti',
    poolKey: 'pacific_islands',
    cities: ['Papeete', 'Faaa', 'Punaauia'],
    neighbors: ['ilhas cook', 'nova zelandia', 'franca'],
  },
  vanuatu: {
    nationality: 'Vanuatu',
    poolKey: 'pacific_islands',
    cities: ['Port Vila', 'Luganville'],
    neighbors: ['fiji', 'ilhas salomao', 'nova caledonia'],
  },
};

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function resolveCountryKey(clubOrCountry?: { country?: string; leagueId?: string } | string): string {
  if (!clubOrCountry) return 'brasil';
  if (typeof clubOrCountry === 'string') {
    const key = normalizeCountryKey(clubOrCountry);
    if (COUNTRY_PROFILES[key]) return key;
    // Common English/alias fallbacks
    if (key === 'england' || key === 'uk') return 'inglaterra';
    if (key === 'brazil') return 'brasil';
    if (key === 'spain') return 'espanha';
    if (key === 'italy') return 'italia';
    if (key === 'germany') return 'alemanha';
    if (key === 'france') return 'franca';
    if (key === 'netherlands') return 'holanda';
    if (key === 'japan') return 'japao';
    if (key === 'south korea' || key === 'korea') return 'coreia do sul';
    if (key === 'usa' || key === 'united states') return 'estados unidos';
    if (key === 'morocco') return 'marrocos';
    if (key === 'egypt') return 'egito';
    if (key === 'saudi arabia') return 'arabia saudita';
    return 'brasil';
  }

  const rawCountry = normalizeCountryKey(clubOrCountry.country);
  if (COUNTRY_PROFILES[rawCountry]) return rawCountry;

  // Fallback by leagueId prefix if club.country is missing or generic (e.g. 'Europa')
  const lid = (clubOrCountry.leagueId || '').toLowerCase();
  if (lid.startsWith('eng_')) return 'inglaterra';
  if (lid.startsWith('esp_')) return 'espanha';
  if (lid.startsWith('ita_')) return 'italia';
  if (lid.startsWith('ger_')) return 'alemanha';
  if (lid.startsWith('fra_')) return 'franca';
  if (lid.startsWith('por_')) return 'portugal';
  if (lid.startsWith('ned_')) return 'holanda';
  if (lid.startsWith('bel_')) return 'belgica';
  if (lid.startsWith('tur_')) return 'turquia';
  if (lid.startsWith('sco_')) return 'escocia';
  if (lid.startsWith('arg_')) return 'argentina';
  if (lid.startsWith('uru_')) return 'uruguai';
  if (lid.startsWith('col_')) return 'colombia';
  if (lid.startsWith('chi_')) return 'chile';
  if (lid.startsWith('mex_')) return 'mexico';
  if (lid.startsWith('usa_') || lid.startsWith('mls')) return 'estados unidos';
  if (lid.startsWith('jpn_')) return 'japao';
  if (lid.startsWith('kor_')) return 'coreia do sul';
  if (lid.startsWith('sau_') || lid.startsWith('ksa_')) return 'arabia saudita';
  if (lid.startsWith('chn_')) return 'china';
  if (lid.startsWith('egy_')) return 'egito';
  if (lid.startsWith('mar_')) return 'marrocos';
  if (lid.startsWith('nga_')) return 'nigeria';
  if (lid.startsWith('rsa_') || lid.startsWith('zaf_')) return 'africa do sul';
  if (lid.startsWith('aus_')) return 'australia';
  return 'brasil';
}

function buildNameFromPool(pool: LocaleNamePool): string {
  const first = pickRandom(pool.firstNames);
  const last = pickRandom(pool.lastNames);
  return `${first} ${last}`;
}

export interface LocalizedYouthIdentity {
  fullName: string;
  nationality: string;
  originCity: string;
}

/**
 * Generates an authentic local name, nationality, and origin city for a youth tryout
 * or academy player based on the club's country.
 * - `COMUNITARIA` stays 100% strictly local from the club's country.
 * - Wider tryouts (`isNationalOrigin` / `isRegionalOrigin`) keep ~86–92% strictly local
 *   with a small realistic chance of a neighboring/regional talent.
 */
export function generateLocalizedYouthIdentity(params: {
  club: Club;
  isNationalOrigin?: boolean;
  isRegionalOrigin?: boolean;
  usedNames: Set<string>;
  brazilStateCities?: Record<string, string[]>;
}): LocalizedYouthIdentity {
  const { club, isNationalOrigin, isRegionalOrigin, usedNames, brazilStateCities } = params;
  const homeKey = resolveCountryKey(club);
  const homeProfile = COUNTRY_PROFILES[homeKey] || COUNTRY_PROFILES.brasil;

  // Small realistic regional talent chance on broader tryouts so squads feel local first
  const neighborChance = isNationalOrigin ? 0.14 : isRegionalOrigin ? 0.08 : 0;
  let chosenKey = homeKey;
  if (neighborChance > 0 && homeProfile.neighbors.length > 0 && Math.random() < neighborChance) {
    const candidateNeighbor = pickRandom(homeProfile.neighbors);
    if (COUNTRY_PROFILES[candidateNeighbor]) {
      chosenKey = candidateNeighbor;
    }
  }

  const profile = COUNTRY_PROFILES[chosenKey] || homeProfile;
  const pool = NAME_POOLS[profile.poolKey] || NAME_POOLS.brazil;

  let fullName = buildNameFromPool(pool);
  let guard = 0;
  while (usedNames.has(fullName) && guard < 20) {
    fullName = buildNameFromPool(pool);
    guard++;
  }
  usedNames.add(fullName);

  let originCity: string;
  if (chosenKey === 'brasil' && brazilStateCities) {
    const allBr = Object.values(brazilStateCities).flat();
    const statePool = (club.state && brazilStateCities[club.state]) || allBr;
    originCity = isNationalOrigin ? pickRandom(allBr) : pickRandom(statePool);
  } else {
    originCity = pickRandom(profile.cities);
  }

  return {
    fullName,
    nationality: profile.nationality,
    originCity,
  };
}

/**
 * Deterministic local player name & nationality generator for CPU academy regens.
 */
export function generateDeterministicLocalizedPlayer(
  club: { country?: string; leagueId?: string },
  seed: number
): { name: string; nationality: string } {
  const key = resolveCountryKey(club);
  const profile = COUNTRY_PROFILES[key] || COUNTRY_PROFILES.brasil;
  const pool = NAME_POOLS[profile.poolKey] || NAME_POOLS.brazil;
  const safeSeed = Math.abs(seed);
  const first = pool.firstNames[safeSeed % pool.firstNames.length];
  const last = pool.lastNames[(safeSeed >> 3) % pool.lastNames.length];
  return {
    name: `${first} ${last}`,
    nationality: profile.nationality,
  };
}

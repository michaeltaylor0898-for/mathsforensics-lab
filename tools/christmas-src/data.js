/* ================= QUESTION BANKS =================
   Standard questions: {q, a}.  Little Elf questions (ages 4–7, read aloud): {q, o:[options], a:index of the right option}.
   Options are shuffled on screen, so the right one can always be written first. */
const CATS = [
  {id:'hist',   name:'History',   ico:'🏛️', col:'#FFC857'},
  {id:'geo',    name:'Geography', ico:'🌍', col:'#3D8BFF'},
  {id:'food',   name:'Kitchen',   ico:'🍳', col:'#FF8A3D'},
  {id:'screen', name:'Screen',    ico:'🎬', col:'#B86BFF'},
  {id:'music',  name:'Music',     ico:'🎵', col:'#3DDC97'},
  {id:'xmas',   name:'Christmas', ico:'🎄', col:'#FF4D5E'}
];

const BANK = {
  hist: {
    s: [
      {q:'In which year did the Titanic sink?', a:'1912'},
      {q:'Who was the first person to walk on the Moon, in 1969?', a:'Neil Armstrong'},
      {q:'Which queen reigned for 70 years, from 1952 to 2022?', a:'Queen Elizabeth II'},
      {q:'In which year was the Great Fire of London?', a:'1666'},
      {q:'Which famous wall came down in 1989?', a:'The Berlin Wall'},
      {q:'Who was the British Prime Minister for most of the Second World War?', a:'Winston Churchill'},
      {q:'Which Tudor king had six wives?', a:'Henry VIII'},
      {q:'In which country are the Pyramids of Giza?', a:'Egypt'},
      {q:'What was the name of the ship the Pilgrims sailed to America in 1620?', a:'The Mayflower'},
      {q:'Which nurse was known as "The Lady with the Lamp"?', a:'Florence Nightingale'},
      {q:'Which country did Christopher Columbus sail for in 1492?', a:'Spain'},
      {q:'In which year did England win the football World Cup?', a:'1966'}
    ],
    l: [
      {q:'Which one is a castle?', o:['🏰','🏠','🚗'], a:0},
      {q:'Knights rode on a… which one?', o:['🐴','🐟','🐸'], a:0},
      {q:'Kings and queens wear a crown. Which one is the crown?', o:['👑','🧦','🍌'], a:0},
      {q:'Dinosaurs lived a long, long time ago. Which one is a dinosaur?', o:['🦖','🐈','🐦'], a:0},
      {q:'Pirates sailed on a… which one?', o:['⛵','🚌','🚲'], a:0},
      {q:'Which one is very, very old: a dinosaur bone or a new toy car?', o:['🦴','🚗'], a:0}
    ]
  },
  geo: {
    s: [
      {q:'What is the capital city of Australia?', a:'Canberra'},
      {q:'What is the longest river in the world?', a:'The Nile (the Amazon is also accepted)'},
      {q:'Which country is shaped like a boot?', a:'Italy'},
      {q:'How many continents are there?', a:'Seven'},
      {q:'Mount Everest sits on the border of Nepal and which other country?', a:'China (Tibet)'},
      {q:'Which ocean lies between Europe and America?', a:'The Atlantic'},
      {q:'In which country is the city of Kyoto?', a:'Japan'},
      {q:'What is the largest country in the world by area?', a:'Russia'},
      {q:'Finland says Santa lives in which town in Lapland?', a:'Rovaniemi'},
      {q:'Which Spanish city is home to the Sagrada Família?', a:'Barcelona'},
      {q:'What is the capital of Scotland?', a:'Edinburgh'},
      {q:'Which is the only continent with no countries?', a:'Antarctica'}
    ],
    l: [
      {q:'Santa lives somewhere snowy. Which picture is snowy?', o:['❄️','🏖️','🌵'], a:0},
      {q:'Which animal lives where it is very, very cold?', o:['🐧','🐪','🦒'], a:0},
      {q:'Which one is the sea?', o:['🌊','🌳','🔥'], a:0},
      {q:'Which animal lives in the hot, sandy desert?', o:['🐪','🐧','🐳'], a:0},
      {q:'Which one is a mountain?', o:['⛰️','🏠','🚂'], a:0},
      {q:'Which one is the Moon?', o:['🌙','⭐','☀️'], a:0}
    ]
  },
  food: {
    s: [
      {q:'What is the main ingredient of guacamole?', a:'Avocado'},
      {q:'Which country does paella come from?', a:'Spain (Valencia)'},
      {q:'Brussels sprouts are named after the capital of which country?', a:'Belgium'},
      {q:'Which nut is marzipan made from?', a:'Almonds'},
      {q:'Which drink is poured over a Christmas pudding and set alight?', a:'Brandy'},
      {q:'At what temperature, in °C, does water boil at sea level?', a:'100 °C'},
      {q:'What is the Spanish Christmas sweet made from almonds, honey and sugar?', a:'Turrón'},
      {q:'In a full English breakfast, black pudding is mainly made from what?', a:'Blood (pork blood with oats and fat)'},
      {q:'Pigs in blankets are sausages wrapped in what?', a:'Bacon'},
      {q:'Which spice comes from the dried stigmas of a crocus flower?', a:'Saffron'},
      {q:'What colour is the inside of a pistachio nut?', a:'Green'},
      {q:'Which fruit is dried to make a prune?', a:'A plum'}
    ],
    l: [
      {q:'Rudolph loves to munch a… which one?', o:['🥕','🍌','🍇'], a:0},
      {q:'Which one is a birthday cake?', o:['🎂','🧦','🚗'], a:0},
      {q:'Which one comes from a cow?', o:['🥛','🍎','🍞'], a:0},
      {q:'Which fruit is yellow?', o:['🍌','🍓','🍇'], a:0},
      {q:'Which one is a cookie?', o:['🍪','🧀','🥚'], a:0},
      {q:'We leave Santa a mince pie and a glass of… which one?', o:['🥛','⚽','🧸'], a:0}
    ]
  },
  screen: {
    s: [
      {q:'In "Home Alone", which city do Kevin\'s family fly to?', a:'Paris'},
      {q:'What is the name of the snowman in "Frozen"?', a:'Olaf'},
      {q:'In "Only Fools and Horses", what is Del Boy\'s surname?', a:'Trotter'},
      {q:'What is the name of the Grinch\'s dog?', a:'Max'},
      {q:'Which 1946 film features George Bailey and an angel called Clarence?', a:'It\'s a Wonderful Life'},
      {q:'In "Elf", what is the name of Will Ferrell\'s character?', a:'Buddy'},
      {q:'In "Friends", what is the coffee shop called?', a:'Central Perk'},
      {q:'Which "Doctor Who" villains shout "Exterminate!"?', a:'The Daleks'},
      {q:'In "The Wizard of Oz" (1939), what colour are Dorothy\'s slippers?', a:'Ruby red'},
      {q:'Which 1970s comedy was set in a Torquay hotel run by Basil?', a:'Fawlty Towers'},
      {q:'Which Disney film features a lion cub called Simba?', a:'The Lion King'},
      {q:'In "The Snowman" (1982), where does the snowman fly the boy to meet Father Christmas?', a:'The North Pole'}
    ],
    l: [
      {q:'Peppa Pig is a… which one?', o:['🐷','🐶','🐱'], a:0},
      {q:'Olaf from Frozen is a… which one?', o:['⛄','🐶','🦄'], a:0},
      {q:'Chase from Paw Patrol is a… which one?', o:['🐶','🐱','🐰'], a:0},
      {q:'Bluey is a… which one?', o:['🐶','🐻','🐸'], a:0},
      {q:'Mickey Mouse is a… which one?', o:['🐭','🐘','🐟'], a:0},
      {q:'Nemo is a… which one?', o:['🐠','🐦','🐒'], a:0}
    ]
  },
  music: {
    s: [
      {q:'Who sang "All I Want for Christmas Is You" in 1994?', a:'Mariah Carey'},
      {q:'Which duo released "Last Christmas" in 1984?', a:'Wham!'},
      {q:'Which Liverpool band recorded "Hey Jude"?', a:'The Beatles'},
      {q:'"Fairytale of New York" was by The Pogues and which singer?', a:'Kirsty MacColl'},
      {q:'How many keys does a standard piano have?', a:'88'},
      {q:'Who was known as "The King of Rock and Roll"?', a:'Elvis Presley'},
      {q:'How many strings does a standard guitar have?', a:'Six'},
      {q:'Which Swedish group won Eurovision in 1974 with "Waterloo"?', a:'ABBA'},
      {q:'Which band had a 1973 Christmas number one with "Merry Xmas Everybody"?', a:'Slade'},
      {q:'Which composer wrote the ballet "The Nutcracker"?', a:'Tchaikovsky'},
      {q:'Who sang "White Christmas" in 1942?', a:'Bing Crosby'},
      {q:'Which singer is known as "Rocket Man" and wrote "Step Into Christmas"?', a:'Elton John'}
    ],
    l: [
      {q:'Which one is a drum?', o:['🥁','🎸','🎺'], a:0},
      {q:'Which one do you blow into?', o:['🎺','🥁','🎹'], a:0},
      {q:'Which one jingles on Santa\'s sleigh?', o:['🔔','🥁','🎸'], a:0},
      {q:'Which one is a guitar?', o:['🎸','🎻','🎹'], a:0},
      {q:'Which animal sings "tweet tweet"?', o:['🐦','🐄','🐸'], a:0},
      {q:'Which one is a piano?', o:['🎹','🥁','🎷'], a:0}
    ]
  },
  xmas: {
    s: [
      {q:'How many reindeer pull Santa\'s sleigh, not counting Rudolph?', a:'Eight'},
      {q:'In "The Twelve Days of Christmas", what is given on the fifth day?', a:'Five gold rings'},
      {q:'Which country sends a Christmas tree to London\'s Trafalgar Square every year?', a:'Norway'},
      {q:'What is Christmas Eve called in Spain?', a:'Nochebuena'},
      {q:'Who wrote "A Christmas Carol"?', a:'Charles Dickens'},
      {q:'What was the name of Scrooge\'s dead business partner?', a:'Jacob Marley'},
      {q:'In Spain, who bring presents on 6 January?', a:'The Three Kings (los Reyes Magos)'},
      {q:'What do Spaniards eat on the chimes at midnight on New Year\'s Eve?', a:'Twelve grapes'},
      {q:'Which plant do people kiss under at Christmas?', a:'Mistletoe'},
      {q:'St Nicholas was born in a town in which modern-day country?', a:'Turkey'},
      {q:'What are the three gifts of the Wise Men?', a:'Gold, frankincense and myrrh'},
      {q:'In which town was Jesus born, according to the Bible?', a:'Bethlehem'}
    ],
    l: [
      {q:'Which one is a Christmas tree?', o:['🎄','🌴','🌵'], a:0},
      {q:'Which one is a present?', o:['🎁','🍎','🚗'], a:0},
      {q:'Which animal pulls Santa\'s sleigh?', o:['🦌','🐄','🐕'], a:0},
      {q:'Which one is a snowman?', o:['⛄','🐻','🏠'], a:0},
      {q:'Which one goes on top of the Christmas tree?', o:['⭐','🌙','☁️'], a:0},
      {q:'Which one is a Christmas stocking?', o:['🧦','🧤','👟'], a:0}
    ]
  }
};

/* Famous Faces: emoji clues to famous people (the host can add real photos in Setup). Little ones get counting and spotting puzzles. */
const PICS = {
  s: [
    {pic:'👑 🐕 🐕 🐎 🇬🇧', hint:'Royal', a:'Queen Elizabeth II'},
    {pic:'⚽ 🇦🇷 🏆 🐐', hint:'Footballer', a:'Lionel Messi'},
    {pic:'⚽ 🇵🇹 7️⃣ 💪', hint:'Footballer', a:'Cristiano Ronaldo'},
    {pic:'🎾 🇪🇸 🧱 🏆', hint:'Tennis player', a:'Rafael Nadal'},
    {pic:'🎸 💙 👞 🕺', hint:'Singer', a:'Elvis Presley'},
    {pic:'🕺 🌙 🚶 🧤', hint:'Singer', a:'Michael Jackson'},
    {pic:'🎹 👓 🚀 👨', hint:'Singer', a:'Elton John'},
    {pic:'🎤 ✨ 🦋 1️⃣3️⃣ 🇺🇸', hint:'Singer', a:'Taylor Swift'},
    {pic:'🚀 🌙 👣 1969', hint:'Astronaut', a:'Neil Armstrong'},
    {pic:'💡 🧠 E=mc²', hint:'Scientist', a:'Albert Einstein'},
    {pic:'🧪 ☢️ 👩 🏅🏅', hint:'Scientist', a:'Marie Curie'},
    {pic:'🎨 👂 🌻', hint:'Painter', a:'Vincent van Gogh'},
    {pic:'🖋️ 🎭 💀 🇬🇧', hint:'Writer', a:'William Shakespeare'},
    {pic:'✍️ ⚡ 🧙 👓', hint:'Writer', a:'J.K. Rowling'},
    {pic:'🐒 🐋 🎙️ 🌍', hint:'TV presenter', a:'Sir David Attenborough'},
    {pic:'👨‍🍳 😡 🍽️ 🇬🇧', hint:'TV chef', a:'Gordon Ramsay'},
    {pic:'🍎 📱 👓 👕', hint:'Businessman', a:'Steve Jobs'},
    {pic:'🎬 🦈 🦖 👽', hint:'Film director', a:'Steven Spielberg'}
  ],
  l: [
    {pic:'🎁🎁🎁🎁', q:'How many presents?', o:['4','3','5'], a:0},
    {pic:'⭐⭐', q:'How many stars?', o:['2','1','3'], a:0},
    {pic:'🦌🦌🦌🦌🦌', q:'How many reindeer?', o:['5','4','6'], a:0},
    {pic:'🕯️🕯️🕯️', q:'How many candles?', o:['3','2','4'], a:0},
    {pic:'🎄🎄🎅🎄', q:'Which one is different?', o:['🎅','🎄'], a:0},
    {pic:'🔴🟢🔴🟢🔴 ❓', q:'What comes next?', o:['🟢','🔴','🔵'], a:0},
    {pic:'🐘 🐭', q:'Which one is bigger?', o:['🐘','🐭'], a:0},
    {pic:'🦌', q:'What colour is Rudolph\'s nose?', o:['🔴','🟢','🔵'], a:0},
    {pic:'⛄⛄⛄⛄⛄⛄', q:'How many snowmen?', o:['6','5','7'], a:0},
    {pic:'🍪🍪 ➕ 🍪', q:'Two cookies and one more. How many now?', o:['3','2','4'], a:0}
  ]
};

/* Spin the Phrase puzzles */
const PHRASES = [
  {cat:'Christmas film', p:'HOME ALONE'},
  {cat:'Song', p:'JINGLE BELL ROCK'},
  {cat:'Food and drink', p:'PIGS IN BLANKETS'},
  {cat:'Thing', p:'CHRISTMAS CRACKER'},
  {cat:'Place', p:'THE NORTH POLE'},
  {cat:'Carol', p:'SILENT NIGHT'},
  {cat:'Phrase', p:'MERRY CHRISTMAS EVERYONE'},
  {cat:'Character', p:'RUDOLPH THE RED NOSED REINDEER'},
  {cat:'Food', p:'MINCE PIES AND MULLED WINE'},
  {cat:'Christmas Eve', p:'HANG UP YOUR STOCKING'}
];
const WHEEL = [5,1,2,10,3,'BANKRUPT',2,4,1,'MISS A TURN',3,5,2,15,1,4];

/* The Crowd Says: made-up surveys. Counts are out of 100 elves. */
const SURVEYS = [
  {q:'Name something you put on a Christmas tree', ans:[['Lights',32],['Baubles',28],['A star',18],['Tinsel',12],['An angel',6]]},
  {q:'Name something Santa brings with him', ans:[['Presents',38],['His sack',22],['Reindeer',16],['His sleigh',14],['Elves',6]]},
  {q:'Name a food you eat at Christmas dinner', ans:[['Turkey',40],['Sprouts',20],['Roast potatoes',16],['Pigs in blankets',12],['Christmas pudding',8]]},
  {q:'Name something people do on Christmas Day', ans:[['Open presents',36],['Eat too much',24],['Watch TV',16],['Play games',12],['Fall asleep',8]]},
  {q:'Name an animal in a nativity play', ans:[['Donkey',34],['Sheep',26],['Cow',18],['Camel',12],['Ox',6]]},
  {q:'Name something that is very cold', ans:[['Snow',30],['Ice',26],['Ice cream',18],['The fridge',14],['A penguin',8]]},
  {q:'Name a Christmas song', ans:[['Jingle Bells',30],['Last Christmas',22],['All I Want for Christmas Is You',18],['Rudolph the Red-Nosed Reindeer',14],['Silent Night',10]]},
  {q:'Name something you might find in a Christmas cracker', ans:[['A paper hat',36],['A joke',30],['A toy',20],['A fortune fish',8],['A keyring',4]]}
];

/* Hex Hunt: one question per letter. s = standard, l = Little Elf version */
const HEX = {
  A:{s:['What A is the capital city of Greece?','Athens'], l:['What A is a red or green fruit?','Apple']},
  B:{s:['What B is the famous bell in London\'s clock tower?','Big Ben'], l:['What B do you blow up at a party?','Balloon']},
  C:{s:['What C is the surname of Santa and his wife?','Claus'], l:['What C says "moo"?','Cow']},
  D:{s:['What D did St George slay?','Dragon'], l:['What D says "woof"?','Dog']},
  E:{s:['What E is the country where the Pyramids are?','Egypt'], l:['What E is a big grey animal with a trunk?','Elephant']},
  F:{s:['What F is the snowman who came to life with a magic hat, in a 1950 song?','Frosty'], l:['What F swims in the water?','Fish']},
  G:{s:['What G is the green creature who stole Christmas?','Grinch'], l:['What G is a tall animal with a very long neck?','Giraffe']},
  H:{s:['What H is the Christmas plant with prickly leaves and red berries?','Holly'], l:['What H do you wear on your head?','Hat']},
  I:{s:['What I is the country where you find Venice?','Italy'], l:['What I is frozen water?','Ice']},
  J:{s:['What J is the month after December?','January'], l:['What J is a wobbly pudding?','Jelly']},
  K:{s:['What K is the skirt worn by Scottish men?','Kilt'], l:['What K do you fly on a windy day?','Kite']},
  L:{s:['What L is the city the Beatles came from?','Liverpool'], l:['What L is a big cat that roars?','Lion']},
  M:{s:['What M is the plant you kiss under at Christmas?','Mistletoe'], l:['What M is a small animal that squeaks?','Mouse']},
  N:{s:['What N is the Christmas play about baby Jesus?','Nativity'], l:['What N is the number after eight?','Nine']},
  O:{s:['What O is the fruit often found at the bottom of a Christmas stocking?','Orange'], l:['What O is a bird that says "twit-twoo"?','Owl']},
  P:{s:['What P is the Italian city with a leaning tower?','Pisa'], l:['What P is an animal that says "oink"?','Pig']},
  R:{s:['What R is Santa\'s most famous reindeer?','Rudolph'], l:['What R is a colourful arch in the sky after rain?','Rainbow']},
  S:{s:['What S is the man who said "Bah! Humbug!"?','Scrooge'], l:['What S is a man made of snow?','Snowman']},
  T:{s:['What T is the bird many people eat for Christmas dinner?','Turkey'], l:['What T is a big stripy cat?','Tiger']},
  W:{s:['What W is the duo who sang "Last Christmas" in 1984?','Wham!'], l:['What W is the biggest animal in the sea?','Whale']}
};

/* Screen & Sound: the host pastes a YouTube link for each in Setup. kid:true items suit the Little Elves. */
const CLIPS = [
  {id:'ofah',  q:'Name the TV show', a:'Only Fools and Horses', yr:'1981', s:'Only Fools and Horses theme tune'},
  {id:'neigh', q:'Name the TV show', a:'Neighbours', yr:'1985', s:'Neighbours theme tune 1985'},
  {id:'dads',  q:'Name the TV show', a:'Dad\'s Army', yr:'1968', s:'Dad\'s Army theme tune'},
  {id:'corrie',q:'Name the TV show', a:'Coronation Street', yr:'1960', s:'Coronation Street theme tune'},
  {id:'friends',q:'Name the TV show', a:'Friends', yr:'1994', s:'Friends theme tune'},
  {id:'simps', q:'Name the TV show', a:'The Simpsons', yr:'1989', s:'The Simpsons theme tune'},
  {id:'ghost', q:'Name the film', a:'Ghostbusters', yr:'1984', s:'Ghostbusters theme song'},
  {id:'bttf',  q:'Name the film', a:'Back to the Future', yr:'1985', s:'Back to the Future theme'},
  {id:'jaws',  q:'Name the film', a:'Jaws', yr:'1975', s:'Jaws theme'},
  {id:'som',   q:'Name the film', a:'The Sound of Music', yr:'1965', s:'The Sound of Music title song'},
  {id:'wham',  q:'Name the song and the singers', a:'"Last Christmas" by Wham!', yr:'1984', s:'Wham Last Christmas'},
  {id:'slade', q:'Name the song and the band', a:'"Merry Xmas Everybody" by Slade', yr:'1973', s:'Slade Merry Xmas Everybody'},
  {id:'snowman',q:'Name the song and the film it comes from', a:'"Walking in the Air", from "The Snowman"', yr:'1982', s:'Walking in the Air The Snowman'},
  {id:'bing',  q:'Name the song and the singer', a:'"White Christmas" by Bing Crosby', yr:'1942', s:'Bing Crosby White Christmas'},
  {id:'peppa', q:'Which programme is this?', a:'Peppa Pig', yr:'2004', s:'Peppa Pig theme tune', kid:true},
  {id:'bluey', q:'Which programme is this?', a:'Bluey', yr:'2018', s:'Bluey theme tune', kid:true},
  {id:'paw',   q:'Which programme is this?', a:'Paw Patrol', yr:'2013', s:'Paw Patrol theme song', kid:true},
  {id:'pat',   q:'Which programme is this?', a:'Postman Pat', yr:'1981', s:'Postman Pat theme tune', kid:true},
  {id:'frozen',q:'Which film is this song from?', a:'Frozen ("Let It Go")', yr:'2013', s:'Frozen Let It Go', kid:true}
];

const TEAM_STYLES = [
  {name:'The Reindeer Squad', ico:'🦌', col:'#FF4D5E'},
  {name:'The Snow Detectives', ico:'❄️', col:'#3DDC97'},
  {name:'The Elf Agents', ico:'🧝', col:'#FFC857'},
  {name:'The Pudding Inspectors', ico:'🍮', col:'#3D8BFF'}
];

const ROUNDS = [
  {id:'pics',   name:'Famous Faces',     ico:'🖼️', mins:8,  blurb:'Who is it? Your famous-people pictures, emoji clues, and counting puzzles for the Little Elves.'},
  {id:'wheel',  name:'Spin the Phrase',  ico:'🎡', mins:12, blurb:'Spin the wheel, call a letter, solve the Christmas phrase.'},
  {id:'crowd',  name:'The Crowd Says',   ico:'📋', mins:10, blurb:'We asked 100 elves. Find the top answers before three strikes.'},
  {id:'hex',    name:'Hex Hunt',         ico:'⬢',  mins:10, blurb:'Answer the letter questions and link your hexes across the board.'},
  {id:'sound',  name:'Screen & Sound',   ico:'📺', mins:10, blurb:'TV themes, film music and Christmas songs. Listen, then name it.'},
  {id:'board',  name:'The Evidence Board', ico:'🎲', mins:15, blurb:'The grand final. Roll, move, answer and collect category badges.'}
];

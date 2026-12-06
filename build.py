#!/usr/bin/env python3
"""Build Word Alchemy into a single self-contained index.html.

Sources:  src/words.json  (wordfreq top-20000 ∩ dwyl words_alpha, 3-7 letters)
          src/game.js    (game logic + UI)
          src/template.html
Output:   game/index.html (single file, no network needed to play)

Also applies a denylist of name-only / junk tokens so the in-game lexicon
does not accept obvious proper nouns or abbreviations as words.
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent

DENYLIST = {
    # junk / abbreviations
    "aaa", "abc",
    # name-only tokens (no common-word sense) present in the source lists
    "aaron", "abraham", "abby", "abigail", "adam", "adolf", "adrian", "alan",
    "albert", "alberto", "alejandro", "alex", "alexander", "alexis", "alfred",
    "alice", "alicia", "alison", "allan", "allen", "ally", "alma", "alvin",
    "amanda", "amelia", "ami", "amos", "amy", "ana", "andre", "andrea",
    "andrew", "andy", "angela", "angie", "anita", "ann", "anna", "anne",
    "annie", "anthony", "ariel", "arnold", "arthur", "aubrey", "audrey",
    "barbara", "barry", "bea", "becky", "bella", "belle", "ben", "benjamin",
    "benny", "bernie", "beth", "betsy", "betty", "beverly", "bianca",
    "billie", "billy", "blair", "blake", "blanche", "bobby", "bonnie",
    "brenda", "brett", "brian", "bridget", "brooke", "brooks", "bruce",
    "buffy", "cal", "cam", "cara", "carey", "carlos", "carmen", "carol",
    "carolyn", "carrie", "carroll", "cary", "casey", "cass", "cassie",
    "cathy", "cecil", "chad", "charles", "cher", "chester", "chloe", "chris",
    "christy", "cindy", "claire", "clara", "clare", "claude", "claudia",
    "clifford", "clinton", "cody", "colleen", "connie", "corey", "cory",
    "craig", "curtis", "cynthia", "dale", "dallas", "dana", "dani", "daniel",
    "danny", "darcy", "darren", "daryl", "dave", "david", "debbie", "deborah",
    "dee", "del", "della", "dennis", "derek", "devon", "diana", "diane",
    "dion", "dixie", "donald", "donna", "donnie", "dora", "doris", "dorothy",
    "douglas", "duane", "duncan", "dustin", "dwight", "dylan", "earl",
    "eddie", "eddy", "edith", "edna", "edgar", "edward", "edwin", "eileen",
    "elaine", "eleanor", "eliza", "ella", "elle", "ellen", "elmer", "elsa",
    "emily", "emma", "emmy", "eric", "erica", "erin", "ernest", "esther",
    "ethel", "ethan", "eugene", "eva", "evelyn", "felix", "fernando",
    "frances", "francis", "franklin", "fred", "freddie", "freddy",
    "gabriel", "gail", "garland", "gary", "gavin", "geneva", "george",
    "georgia", "gerald", "gilbert", "gillian", "gloria", "glen", "glenn",
    "gordon", "greg", "gregory", "gwen", "hanna", "harold", "harriet",
    "harry", "heidi", "helen", "helena", "henry", "herbert", "hilary",
    "hillary", "howard", "hugh", "ian", "irene", "isaac", "isabel", "isis",
    "jacob", "jaime", "jamie", "jan", "jane", "janet", "janice", "jason",
    "jean", "jeanne", "jeff", "jeffrey", "jen", "jenna", "jenny", "jeremy",
    "jerome", "jerry", "jess", "jesse", "jessica", "jessie", "jesus",
    "jill", "jim", "jimmy", "joan", "joanna", "joanne", "joe", "joey",
    "john", "jonathan", "jordan", "jorge", "jose", "joseph", "josh",
    "joshua", "joyce", "juan", "judith", "judy", "julia", "julie", "juliet",
    "julian", "justin", "karen", "kat", "kate", "kathryn", "kathy", "katie",
    "katrina", "katy", "kay", "keith", "kelly", "ken", "kenneth", "kerry",
    "kevin", "kim", "kirby", "kris", "kristen", "kurt", "kyle", "kylie",
    "lamar", "lana", "lance", "larry", "laura", "laurie", "lawrence", "lea",
    "leah", "leigh", "lena", "leon", "leonard", "leone", "leslie", "lib",
    "lilly", "linda", "lindsay", "lindsey", "lisa", "liv", "liz", "lizzie",
    "lloyd", "logan", "lois", "lola", "lori", "lou", "louisa", "louise",
    "louis", "lucia", "lucy", "luis", "lulu", "lydia", "lynn", "madonna",
    "maggie", "manuel", "mara", "marc", "marcus", "margot", "maria",
    "marian", "marie", "marilyn", "marina", "marion", "martha", "martin",
    "marty", "marvin", "mary", "matt", "matthew", "maureen", "maurice",
    "maxwell", "meg", "mel", "melissa", "michael", "miguel", "mimi",
    "mina", "minnie", "miranda", "miriam", "mitchell", "molly", "mona",
    "monica", "morgan", "nana", "nancy", "natalie", "nathan", "neil",
    "nicholas", "nicky", "nina", "noah", "nora", "norma", "norman", "olga",
    "oliver", "olivia", "ollie", "oscar", "owen", "pam", "pamela",
    "pandora", "patrick", "patty", "paul", "paula", "pauline", "peggy",
    "peter", "phil", "philip", "phillip", "phoebe", "phyllis", "polly",
    "rachel", "ralph", "randall", "randolph", "randy", "raul", "raymond",
    "rebecca", "reggie", "regina", "reginald", "ricardo", "richard",
    "ricky", "rita", "robert", "roberto", "rodney", "roger", "ronald",
    "rory", "ros", "rosa", "russell", "ruth", "ryan", "sabrina", "sal",
    "sally", "sam", "sammy", "samuel", "sandra", "sara", "sarah", "scott",
    "sean", "serena", "sergio", "seth", "shane", "shannon", "sharon",
    "shawn", "shea", "sheila", "shelley", "shelly", "shirley", "sidney",
    "silva", "simon", "sioux", "sofia", "sonny", "sophia", "stacey",
    "stacy", "stanley", "starr", "stephen", "steve", "steven", "susan",
    "suzanne", "sydney", "sylvia", "tammy", "tanya", "tara", "tate", "ted",
    "teresa", "terrence", "theresa", "tim", "timothy", "tina", "toby",
    "todd", "tom", "tommy", "tony", "tory", "tracey", "tracy", "travis",
    "troy", "tyler", "una", "val", "valerie", "vanessa", "vera", "vicky",
    "victor", "vin", "vincent", "vivian", "wallace", "wally", "walter",
    "warren", "wayne", "wendy", "wesley", "whitney", "william", "willie",
    "willy", "winnie", "zachary", "zack",
}


def main():
    words = json.loads((ROOT / "src" / "words.json").read_text())
    kept = sorted({w for w in words if w not in DENYLIST})
    print(f"words: {len(words)} -> {len(kept)} after denylist ({len(words) - len(kept)} removed)")
    game_js = (ROOT / "src" / "game.js").read_text()
    template = (ROOT / "src" / "template.html").read_text()
    words_js = "const WORDS = " + json.dumps(kept, separators=(",", ":")) + ";"
    html = template.replace("/*__WORDS_JSON__*/", words_js)
    html = html.replace("/*__GAME_JS__*/", game_js)
    html = html.replace("__WORD_COUNT__", str(len(kept)))
    (ROOT / "game" / "index.html").write_text(html)
    print(f"wrote game/index.html ({len(html)} bytes)")


if __name__ == "__main__":
    main()

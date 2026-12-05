from main import filtere_faeden

assert filtere_faeden(["Blauer Ideenfaden", "Korken"], "faden") == ["Blauer Ideenfaden"]
assert filtere_faeden(["Blauer Ideenfaden", "Korken"], "KORKEN") == ["Korken"]
assert filtere_faeden(["Blauer Ideenfaden", "Korken"], "") == ["Blauer Ideenfaden", "Korken"]
print("tests ok")
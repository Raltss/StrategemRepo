import requests
import time
import mysql.connector
from mysql.connector import Error

try:
    conn = mysql.connector.connect(
        host='localhost',
        user='strategem',
        password='strategem',
        database='riot_api'
    )

    if conn.is_connected():
        print("Successfully connected to the database")
        cursor = conn.cursor()

except Error as e:
    print("Error while connecting to MySQL:", e)

api_key = "RGAPI-c6f2f840-bfca-4fed-bb29-6a9d1d59e101"

ranks = ["PLATINUM"]
tiers = ["II"]
pages = [3]
# rank = "EMERALD"
# tier = "I"
# page = 1

def get_summonerId(rank, tier, page):
  lv4_url = "https://ph2.api.riotgames.com/lol/league/v4/entries/RANKED_SOLO_5x5/"+rank+"/"+tier+"?page="+str(page) + '&api_key=' + api_key
  summonerId_list = []
  while True:
      l = requests.get(lv4_url)
      print (l.status_code)
      print ("Getting summoner id")
      if l.status_code == 429:
        print("Sleeping")
        time.sleep(1)
        continue

      player_ladder_info = l.json()
      for summonerId in player_ladder_info:
          summonerId_list.append(summonerId['summonerId'])
      break
  
  return summonerId_list
  
def get_puuid(summonerId):
  sv4_url = "https://ph2.api.riotgames.com/lol/summoner/v4/summoners/"+summonerId + '?api_key=' + api_key
  p = requests.get(sv4_url)
  puuid = p.json()

  while True:
      p = requests.get(sv4_url)
      print (p.status_code)
      print ("Getting puuid")
      if p.status_code == 429:
        print("Sleeping")
        time.sleep(1)
        continue
      
      puuid = puuid['puuid']
      break
  
  return puuid
  
def get_matchid(puuid):
  mv5p_url = "https://sea.api.riotgames.com/lol/match/v5/matches/by-puuid/"+puuid+"/ids?type=ranked&start=0&count=10"+ '&api_key=' + api_key
  m = requests.get(mv5p_url)
  matches = m.json()
  # matchid = matches[0]
  # return matchid

  matchid_list = []

  while True:
      m = requests.get(mv5p_url)
      print (m.status_code)
      print ("Getting match id")
      if m.status_code == 429:
        print("Sleeping")
        time.sleep(1)
        continue
      
      for matchid in matches:
        matchid_list.append(matchid)
      break
  
  return matchid_list
 
def get_player_info(matchid):
  mv5m_url = "https://sea.api.riotgames.com/lol/match/v5/matches/"+matchid + '?api_key=' + api_key
  data = requests.get(mv5m_url)
  player_info = data.json()

  while True:
      data = requests.get(mv5m_url)
      print (data.status_code)
      print ("Getting playerinfo")
      if data.status_code == 429:
        print("Sleeping")
        time.sleep(1)
        continue
      
      break
  return player_info
  
def get_player_data(player_info, participant):

  # specific data needed
  puu_id = player_info['metadata']['participants'][participant]
  match_id = player_info['metadata']['matchId']
  team_id = player_info['info']['participants'][participant]['teamId']
  # if team_id == 100:
  #   team_id = "Blue"
  # else:
  #   team_id = "Red"
  champ_name = player_info['info']['participants'][participant]['championName']
  lane = player_info['info']['participants'][participant]['lane']
  win_storage = player_info['info']['participants'][participant]['win']

  print (puu_id)
  print (match_id)
  print (team_id)
  print (champ_name)
  print (lane)
  print (win_storage)

  # runes
  perks = player_info['info']['participants'][participant]['perks']

  runes = [
    perks['styles'][0]['selections'][0]['perk'],
    perks['styles'][0]['selections'][1]['perk'],
    perks['styles'][0]['selections'][2]['perk'],
    perks['styles'][0]['selections'][3]['perk'],
    perks['styles'][1]['selections'][0]['perk'],
    perks['styles'][1]['selections'][1]['perk']
]

  # get rune names from rune codes
  rune = "https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/perks.json"
  runes_json = requests.get(rune).json()

  print()
  print("Runes:")

  rune_names = ["","","","","",""]
  rune_names_list = []

  for id in runes_json:
    for i in (0, 1, 2, 3, 4, 5):
      if runes[i] == id['id']:
          rune_names[i] = id['name']
          rune_names_list.append(rune_names[i])


  for rune_name in rune_names:
   print(rune_name)

  # items
  items = [
    player_info['info']['participants'][participant]['item0'],
    player_info['info']['participants'][participant]['item1'],
    player_info['info']['participants'][participant]['item2'],
    player_info['info']['participants'][participant]['item3'],
    player_info['info']['participants'][participant]['item4'],
    player_info['info']['participants'][participant]['item5']
  ]

  # get item names from item codes
  item = "https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/items.json"
  item_json = requests.get(item).json()

  print()
  print("Items:")

  item_names = ["","","","","",""]
  item_names_list = []

  for id in item_json:
    for i in (0, 1, 2, 3, 4, 5):
      if items[i] == id['id']:
          item_names[i] = id['name']
          item_names_list.append(item_names[i])

  for item_name in item_names:
   print(item_name)

  print()

  db = [match_id]
  cursor.execute('''
  INSERT INTO match_table (match_Id) VALUES (%s)
  ''',db)
  conn.commit()

  rows_to_insert = []

  for i in range(6):
    item_name = item_names_list[i] if i < len(item_names_list) else None
    rune_name = rune_names_list[i] if i < len(rune_names_list) else None
    rows_to_insert.append((puu_id, match_id, team_id, lane, win_storage, champ_name, item_name, rune_name))

  cursor.executemany('''
      INSERT INTO match_participant (puu_Id, match_Id, team_Id, lane, win_storage, champ_name, Items, Runes) 
      VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
  ''', rows_to_insert)

  conn.commit()

  print("Items List:", item_names_list) #for Items column output in db
  print("Runes List:", rune_names_list) #for Runes column output in db


for rank in ranks:
  for tier in tiers:
    for page in pages:
      def get_player_data_nested(rank, tier, page):
        summonerIds = get_summonerId(rank, tier, page)
        for summonerId in summonerIds:
          puuid = get_puuid(summonerId)
          matchids = get_matchid(puuid)
          for matchid in matchids:
            player_info = get_player_info(matchid)
            for participant in range(10):
              get_player_data(player_info, participant)

get_player_data_nested(rank, tier, page)

# summonerIds = get_summonerId(rank, tier, page)
# puuid = get_puuid(summonerIds[0])
# matchid = get_matchid(puuid)
# player_info = get_player_info(matchid[0])
# get_player_data(player_info, 0)

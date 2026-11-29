import subprocess

# 1. Sync movies from host to Docker
cmd_host_movies = [
    "docker", "exec", "-e", "PGPASSWORD=root", "trio-postgres",
    "psql", "-h", "host.docker.internal", "-p", "5432", "-U", "postgres", "-d", "cinepass_movie_db",
    "-t", "-A", "-F", "|||",
    "-c", "SELECT title, description, duration_minutes, genre, language, poster_url, rating, release_date, status FROM movies;"
]

res_m = subprocess.run(cmd_host_movies, capture_output=True, text=True, check=True)
movie_sql = []
for line in res_m.stdout.splitlines():
    if not line.strip():
        continue
    parts = line.strip().split("|||")
    if len(parts) != 9:
        continue
    title, desc, dur, genre, lang, poster, rating, rdate, status = parts
    title_esc = title.replace("'", "''")
    desc_esc = (desc or "").replace("'", "''")
    genre_esc = (genre or "Action").replace("'", "''")
    lang_esc = (lang or "English").replace("'", "''")
    dur_sql = dur if dur else "120"
    rating_sql = rating if rating else "8.0"
    rdate_sql = f"'{rdate}'" if rdate else "CURRENT_DATE"
    status_esc = (status or "ACTIVE").replace("'", "''")
    poster_sql = f"'{poster}'" if poster else "NULL"
    
    sql = f"""
    INSERT INTO movies (title, description, duration_minutes, genre, language, poster_url, rating, release_date, status)
    SELECT '{title_esc}', '{desc_esc}', {dur_sql}, '{genre_esc}', '{lang_esc}', {poster_sql}, {rating_sql}, {rdate_sql}, '{status_esc}'
    WHERE NOT EXISTS (SELECT 1 FROM movies WHERE LOWER(title) = LOWER('{title_esc}'));
    """
    movie_sql.append(sql)

if movie_sql:
    full_m_sql = "BEGIN;\n" + "\n".join(movie_sql) + "\nCOMMIT;"
    subprocess.run(["docker", "exec", "-i", "trio-postgres", "psql", "-U", "postgres", "-d", "cinepass_movie_db"],
                   input=full_m_sql, text=True, check=True)
    print("Movies synced.")

# 2. Sync theaters
cmd_host_theaters = [
    "docker", "exec", "-e", "PGPASSWORD=root", "trio-postgres",
    "psql", "-h", "host.docker.internal", "-p", "5432", "-U", "postgres", "-d", "cinepass_theater_db",
    "-t", "-A", "-F", "|||",
    "-c", "SELECT name, city, address, number_of_screens, status FROM theaters;"
]
res_t = subprocess.run(cmd_host_theaters, capture_output=True, text=True, check=True)
th_sql = []
for line in res_t.stdout.splitlines():
    if not line.strip():
        continue
    parts = line.strip().split("|||")
    if len(parts) != 5:
        continue
    name, city, addr, screens, status = parts
    name_esc = (name or "Trio Cinema").replace("'", "''")
    city_esc = (city or "Hyderabad").replace("'", "''")
    addr_esc = (addr or "Main Road").replace("'", "''")
    screens_sql = screens if screens else "4"
    status_esc = (status or "ACTIVE").replace("'", "''")
    
    sql = f"""
    INSERT INTO theaters (name, city, address, number_of_screens, status)
    SELECT '{name_esc}', '{city_esc}', '{addr_esc}', {screens_sql}, '{status_esc}'
    WHERE NOT EXISTS (SELECT 1 FROM theaters WHERE LOWER(name) = LOWER('{name_esc}'));
    """
    th_sql.append(sql)

if th_sql:
    full_t_sql = "BEGIN;\n" + "\n".join(th_sql) + "\nCOMMIT;"
    subprocess.run(["docker", "exec", "-i", "trio-postgres", "psql", "-U", "postgres", "-d", "cinepass_theater_db"],
                   input=full_t_sql, text=True, check=True)
    print("Theaters synced.")

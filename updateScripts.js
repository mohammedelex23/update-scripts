const loginfixScript = `

:global fncJD do={
:local months [:toarray "jan,feb,mar,apr,may,jun,jul,aug,sep,oct,nov,dec"];
:local jd

:local M
:local D
:local Y

:local osVersion [/system resource get version]

# Extract major and minor version numbers
:local major [:tonum [:pick $osVersion 0 1]]
:local minor [:tonum [:pick $osVersion 2 4]]

# Get system date
:local rawDate [/system clock get date]

# Check if version is 7.10 or later (ISO format)
:if (($major > 7) || ($major = 7 && $minor >= 10)) do={
    :put "Using ISO date format (RouterOS 7.10+)"
    # Format: yyyy-mm-dd
    :set Y [:tonum [:pick $rawDate 0 4]]
    :set M [:tonum [:pick $rawDate 5 7]]
    :set D [:tonum [:pick $rawDate 8 10]]
} else={
    :put "Using legacy date format"
    # Format: MMM/DD/YYYY
    :local monthText [:pick $rawDate 0 3]
    :local monthArray {"jan";"feb";"mar";"apr";"may";"jun";"jul";"aug";"sep";"oct";"nov";"dec"}
    :set M ([:find $monthArray $monthText])
    :set M ($M + 1)
    :set D [:tonum [:pick $rawDate 4 6]]
    :set Y [:tonum [:pick $rawDate 7 11]]
}

:put (" $M $Y $D")

:if ( $M = 1 || $M = 2) do={
    :set Y ($Y-1);
    :set M ($M+12);
}
:local A ($Y/100)
:local B ($A/4)
:local C (2-$A+$B)
:local E ((($Y+4716) * 36525)/100)
:local F ((306001*($M+1))/10000)
:local jd ($C+$D+$E+$F-1525)
:return $jd
};

:global timestamp do={
:global fncJD $fncJD
:local currtime [/system clock get time];
:local jdnow [$fncJD [/system clock get date]]
:local days ($jdnow - 2440587)
:local ore [:pick $currtime 0 2]
:local minute [:pick $currtime 3 5]
:local secunde [:pick $currtime 6 8]
:return (($days * 86400) + ($ore * 3600) + ($minute * 60) + $secunde - [/system clock get gmt-offset]);
}



:local cyear
:local ntpStatus
# Get system date
:local rawDate [/system clock get date]
:local dateStr "$rawDate"


:local mark [:find $dateStr "/"]
:put $mark
:if ($mark = 3) do={
  :put "RouterOS 6.x-style date detected: $dateStr"
  :set cyear [:tonum [:pick $rawDate 7 11]]
} else={
  :put "RouterOS 7.10+ ISO-style date detected: $dateStr"
  :set cyear [:tonum [:pick $rawDate 0 4]]
}

# get ntp client status
:set ntpStatus [/system/ntp/client/get status]      

:if ($ntpStatus = "synchronized") do={
    :foreach username in=[/ip hotspot user find where (email~"@login.com") !disabled ] do={ 
        :local email [/ip hotspot user get $username email]

        :local atIndex [:find $email "@"]
        :local rawValidity ""


        :if ($atIndex > 0) do={
            :set rawValidity [:pick $email 0 $atIndex]
        }
        

        :local unit [:pick $rawValidity ([:len $rawValidity] - 1) [:len $rawValidity]]
        :local value [:tonum [:pick $rawValidity 0 ([:len $rawValidity] - 1)]]


        :global timestamp

        # Step 1: Get current timestamp
        :local now [$timestamp]
        :put ("now $now")

        :local multiplier 1
        :if ($unit = "h") do={ :set multiplier 3600 }
        :if ($unit = "d") do={ :set multiplier 86400 }
        :if ($unit = "w") do={ :set multiplier (7 * 86400) }
        :if ($unit = "m") do={ :set multiplier (30 * 86400) }

        :local durationSeconds ($value * $multiplier)

        # Step 3: Add duration to current timestamp
        :local futureTimestamp ($now + $durationSeconds)

        # Step 4: Output result
        :put ("Future timestamp: $futureTimestamp")
        
        :local currentTime [/system clock get time]
        :local hour [:pick $currentTime 0 2]
        :local minute [:pick $currentTime 3 5]
        :local dashedTime ("h/" . $hour . "/m/" . $minute)

        :put $dashedTime
        

        :local cdate [/system clock get date];

        :local when ($cdate . "/" . $dashedTime);
        :local emailValue ($rawValidity . $when . "@started.com")

        /ip hotspot user set $username comment="$futureTimestamp" email=$emailValue;
        
    }
}
    # updated loginfix

`;

async function updateLoginFixScheduler(conn) {
  try {
    const loginFix = "loginfix";

    // Step 1: Find scheduler by name
    const schedulers = await conn.write("/system/scheduler/print", [
      `?name=${loginFix}`,
      "=.proplist=.id",
    ]);

    if (schedulers.length > 0) {
      const id = schedulers[0][".id"];

      // Step 2: Update on-event
      await conn.write("/system/scheduler/set", [
        `=.id=${id}`,
        `=on-event=${loginfixScript}`,
      ]);

      console.log(`✅ Scheduler ${loginFix} updated`);
      return `✅ Scheduler ${loginFix} updated`;
    } else {
      console.log(`❌ Scheduler ${loginFix} not found`);
      throw new Error(`${loginfix} not updated`);
    }
  } catch (error) {
    console.error(`❌ Error updating ${loginfix} scheduler:`, error.message);
    return null;
  }
}

const realtimeScript = `
:global fncJD do={
:local months [:toarray "jan,feb,mar,apr,may,jun,jul,aug,sep,oct,nov,dec"];
:local jd

:local M
:local D
:local Y

:local osVersion [/system resource get version]

# Extract major and minor version numbers
:local major [:tonum [:pick $osVersion 0 1]]
:local minor [:tonum [:pick $osVersion 2 4]]

# Get system date
:local rawDate [/system clock get date]

# Check if version is 7.10 or later (ISO format)
:if (($major > 7) || ($major = 7 && $minor >= 10)) do={
    :put "Using ISO date format (RouterOS 7.10+)"
    # Format: yyyy-mm-dd
    :set Y [:tonum [:pick $rawDate 0 4]]
    :set M [:tonum [:pick $rawDate 5 7]]
    :set D [:tonum [:pick $rawDate 8 10]]
} else={
    :put "Using legacy date format"
    # Format: MMM/DD/YYYY
    :local monthText [:pick $rawDate 0 3]
    :local monthArray {"jan";"feb";"mar";"apr";"may";"jun";"jul";"aug";"sep";"oct";"nov";"dec"}
    :set M ([:find $monthArray $monthText])
    :set M ($M + 1)
    :set D [:tonum [:pick $rawDate 4 6]]
    :set Y [:tonum [:pick $rawDate 7 11]]
}

:put (" $M $Y $D")

:if ( $M = 1 || $M = 2) do={
    :set Y ($Y-1);
    :set M ($M+12);
}
:local A ($Y/100)
:local B ($A/4)
:local C (2-$A+$B)
:local E ((($Y+4716) * 36525)/100)
:local F ((306001*($M+1))/10000)
:local jd ($C+$D+$E+$F-1525)
:return $jd
};

:global timestamp do={
:global fncJD $fncJD
:local currtime [/system clock get time];
:local jdnow [$fncJD [/system clock get date]]
:local days ($jdnow - 2440587)
:local ore [:pick $currtime 0 2]
:local minute [:pick $currtime 3 5]
:local secunde [:pick $currtime 6 8]
:return (($days * 86400) + ($ore * 3600) + ($minute * 60) + $secunde - [/system clock get gmt-offset]);
}



# check if year = 1970 do not do anything
:local rawDate [/system clock get date]
:local dateStr "$rawDate"
:put ("dateStr $dateStr")

:local cyear

:local mark [:find $dateStr "/"]
:put $mark
:if ($mark = 3) do={
  :put "RouterOS 6.x-style date detected: $dateStr"
  :set cyear [:tonum [:pick $rawDate 7 11]]
} else={
  :put "RouterOS 7.10+ ISO-style date detected: $dateStr"
  :set cyear [:tonum [:pick $rawDate 0 4]]
}


# adjust timezone if neccessary
:local tz [/system clock get gmt-offset]
  
:if (tz != 7200) do={
   # adjust
  /system clock set time-zone-name="Africa/Khartoum"
}


# if date is correct

:if (cyear != 1970) do={

    :foreach username in=[/ip hotspot user find where (email~"started.com") !disabled ] do={ 
        :local loggedinTime [/ip hotspot user get $username comment]

        # get current timestamp
        :global timestamp
        :local now [$timestamp]

        :if ($now >= $loggedinTime) do={ 
            :local time [:totime [/system clock get time]];
            :local date [/system clock get date];

            :local when ($date . " " . $time);
        
            /ip hotspot cookie remove [find user=[/ip hotspot user get $username name]]
            /ip hotspot active remove [find user=[/ip hotspot user get $username name]]
            /ip hotspot user set disabled=yes comment="finished at $when loggedin at $loggedinTime" $username
     

        }

    }

}
# updated realtime
`;
async function updateRealtimeScheduler(conn) {
  try {
    const realtime = "realtime";

    // Step 1: Find scheduler by name
    const schedulers = await conn.write("/system/scheduler/print", [
      `?name=${realtime}`,
      "=.proplist=.id",
    ]);

    if (schedulers.length > 0) {
      const id = schedulers[0][".id"];

      // Step 2: Update on-event
      await conn.write("/system/scheduler/set", [
        `=.id=${id}`,
        `=on-event=${realtimeScript}`,
      ]);

      console.log(`✅ Scheduler ${realtime} updated`);
      return `✅ Scheduler ${realtime} updated`;
    } else {
      console.log(`❌ Scheduler ${realtime} not found`);
      throw new Error(`${realtime} not updated`);
    }
  } catch (error) {
    console.error(`❌ Error updating ${realtime} scheduler:`, error.message);
    return null;
  }
}

const onLogin = `

:global fncJD do={
          :local months [:toarray "jan,feb,mar,apr,may,jun,jul,aug,sep,oct,nov,dec"];
          :local jd

          :local M
          :local D
          :local Y

          :local osVersion [/system resource get version]

          # Extract major and minor version numbers
          :local major [:tonum [:pick $osVersion 0 1]]
          :local minor [:tonum [:pick $osVersion 2 4]]

          # Get system date
          :local rawDate [/system clock get date]

          # Check if version is 7.10 or later (ISO format)
          :if (($major > 7) || ($major = 7 && $minor >= 10)) do={
              :put "Using ISO date format (RouterOS 7.10+)"
              # Format: yyyy-mm-dd
              :set Y [:tonum [:pick $rawDate 0 4]]
              :set M [:tonum [:pick $rawDate 5 7]]
              :set D [:tonum [:pick $rawDate 8 10]]
          } else={
              :put "Using legacy date format"
              # Format: MMM/DD/YYYY
              :local monthText [:pick $rawDate 0 3]
              :local monthArray {"jan";"feb";"mar";"apr";"may";"jun";"jul";"aug";"sep";"oct";"nov";"dec"}
              :set M ([:find $monthArray $monthText])
              :set M ($M + 1)
              :set D [:tonum [:pick $rawDate 4 6]]
              :set Y [:tonum [:pick $rawDate 7 11]]
          }

          :put (" $M $Y $D")

          :if ( $M = 1 || $M = 2) do={
              :set Y ($Y-1);
              :set M ($M+12);
          }
          :local A ($Y/100)
          :local B ($A/4)
          :local C (2-$A+$B)
          :local E ((($Y+4716) * 36525)/100)
          :local F ((306001*($M+1))/10000)
          :local jd ($C+$D+$E+$F-1525)
          :return $jd
          };

          :global timestamp do={
          :global fncJD $fncJD
          :local currtime [/system clock get time];
          :local jdnow [$fncJD [/system clock get date]]
          :local days ($jdnow - 2440587)
          :local ore [:pick $currtime 0 2]
          :local minute [:pick $currtime 3 5]
          :local secunde [:pick $currtime 6 8]
          :return (($days * 86400) + ($ore * 3600) + ($minute * 60) + $secunde - [/system clock get gmt-offset]);
          }



          # check if year = 1970 do not do anything
          :local rawDate [/system clock get date]
          :local dateStr "$rawDate"
          :put ("dateStr $dateStr")

          :local cyear
          :local ntpStatus

          :local mark [:find $dateStr "/"]
          :put $mark
          :if ($mark = 3) do={
            :put "RouterOS 6.x-style date detected: $dateStr"
            :set cyear [:tonum [:pick $rawDate 7 11]]
          } else={
            :put "RouterOS 7.10+ ISO-style date detected: $dateStr"
            :set cyear [:tonum [:pick $rawDate 0 4]]
          }


          # actual code is here 

          # adjust timezone if neccessary
          :local tz [/system clock get gmt-offset]
            
          :if (tz != 7200) do={
            # adjust
            /system clock set time-zone-name="Africa/Khartoum"
          }

            :local username
            :set username "$user"
            
          :if ( [ /ip hotspot user get $user email ] ~ "hotspot.com" ) do={  
            
            # get ntp client status
            :set ntpStatus [/system/ntp/client/get status]
      
            :if ($ntpStatus = "synchronized") do={

              :local userEmail [/ip hotspot user get $user email]
              :log info ("Email for $user is $userEmail")

              # assign it to rawValidity 

              :local atIndex [:find $userEmail "@"]
              :local rawValidity ""


              :if ($atIndex > 0) do={
                :set rawValidity [:pick $userEmail 0 $atIndex]
              }
          

              :local unit [:pick $rawValidity ([:len $rawValidity] - 1) [:len $rawValidity]]
              :local value [:tonum [:pick $rawValidity 0 ([:len $rawValidity] - 1)]]

              :log info $value
              :log info $unit     

        

              :global timestamp

              # Step 1: Get current timestamp
              :local now [$timestamp]
              :put ("now $now")

              :local multiplier 1
              :if ($unit = "h") do={ :set multiplier 3600 }
              :if ($unit = "d") do={ :set multiplier 86400 }
              :if ($unit = "w") do={ :set multiplier (7 * 86400) }
              :if ($unit = "m") do={ :set multiplier (30 * 86400) }

              :local durationSeconds ($value * $multiplier)

              # Step 3: Add duration to current timestamp
              :local futureTimestamp ($now + $durationSeconds)

              # Step 4: Output result
              :put ("Future timestamp: $futureTimestamp")
              
              :local currentTime [/system clock get time]
              :local hour [:pick $currentTime 0 2]
              :local minute [:pick $currentTime 3 5]
              :local dashedTime ("h/" . $hour . "/m/" . $minute)

              :put $dashedTime
              

              :local cdate [/system clock get date];

              :local when ($cdate . "/" . $dashedTime);
              :local emailValue ($rawValidity . $when . "@started.com")

             
              /ip hotspot user set $username comment="$futureTimestamp" email=$emailValue;
            
            } else={

              :local userEmail [/ip hotspot user get $user email]
              :log info ("Email for $user is $userEmail")

              # assign it to rawValidity 

              :local atIndex [:find $userEmail "@"]
              :local rawValidity ""


              :if ($atIndex > 0) do={
                :set rawValidity [:pick $userEmail 0 $atIndex]
              }
          

              :local unit [:pick $rawValidity ([:len $rawValidity] - 1) [:len $rawValidity]]
              :local value [:tonum [:pick $rawValidity 0 ([:len $rawValidity] - 1)]]

              :log info $value
              :log info $unit     

              /ip hotspot user set $user  email="$value$unit@login.com";
            
            }

      }
  # updated onlogin
`;
async function updateUserProfile(conn, profileName) {
  try {
    // Step 1: Find the profile by name
    const profiles = await conn.write("/ip/hotspot/user/profile/print", [
      `?name=${profileName}`,
      "=.proplist=.id",
    ]);

    if (profiles.length === 0) {
      console.error(`❌ User profile ${profileName} not found`);
      return null;
    }

    const id = profiles[0][".id"];

    // Step 2: Update its on-login script
    await conn.write("/ip/hotspot/user/profile/set", [
      `=.id=${id}`,
      `=on-login=${onLogin}`,
    ]);

    console.log(`✅ on-login of ${profileName} updated`);
    return `✅ on-login of ${profileName} updated`;
  } catch (error) {
    console.error(
      `❌ Error updating ${profileName} user profile:`,
      error.message,
    );
    return null;
  }
}

const updatestatsScript = `# --- 0. SAFETY LOCK CHECK ---
:local isProcessing false
:foreach p in=[/ip hotspot user profile find where name~"stats-"] do={
    :local comm [/ip hotspot user profile get $p on-logout]
    :if ($comm ~ "READY=false" && $comm ~ "DUR=") do={ :set isProcessing true }
}

:if ($isProcessing) do={
    :log warning "Stats Script: Previous process still running or locked. Skipping."
    :error "Process locked"
}

# 1. Reset all stats profiles to 0
:foreach p in=[/ip hotspot user profile find where name~"stats-"] do={
    /ip hotspot user profile set $p on-logout="TYPE=TIME;DUR=;USED=0;AVAIL=0;TOTAL=0;READY=false"
}

# 2. Loop through users in real-time
:foreach i in=[/ip hotspot user find where profile="real-time"] do={
    :local uEmail [/ip hotspot user get $i email]
    
    :if ($uEmail ~ "hotspot" || $uEmail ~ "started") do={
        :local hPos [:find $uEmail "h"]
        
        :if ([:len $hPos] > 0) do={
            :local numPart [:pick $uEmail 0 $hPos]
            :local duration ("" . $numPart . "_hours")
            :local statsProf ("stats-" . $duration)

            :if ([:len [/ip hotspot user profile find name=$statsProf]] = 0) do={
                /ip hotspot user profile add name=$statsProf
                /ip hotspot user profile set [find name=$statsProf] on-logout="TYPE=TIME;DUR=$duration;USED=0;AVAIL=0;TOTAL=0;READY=false"
            }

            :local currentComm [/ip hotspot user profile get [find name=$statsProf] on-logout]
            
            :local cTotal 0
            :local cUsed 0
            
            # --- FIX: PRECISE PARSING FOR TOTAL ---
            :local tStart ([:find $currentComm "TOTAL="] + 6)
            # Find the end of the number (look for a semicolon or the end of the string)
            :local tEnd [:find $currentComm ";" $tStart]
            :if ([:len $tEnd] = 0) do={ :set tEnd [:len $currentComm] }
            :set cTotal [:tonum [:pick $currentComm $tStart $tEnd]]
            
            # --- FIX: PRECISE PARSING FOR USED ---
            :local uStart ([:find $currentComm "USED="] + 5)
            :local uEnd [:find $currentComm ";" $uStart]
            :set cUsed [:tonum [:pick $currentComm $uStart $uEnd]]

            # Increment logic
            :if ($uEmail ~ "hotspot") do={ :set cTotal ($cTotal + 1) }
            :if ($uEmail ~ "started") do={ :set cUsed ($cUsed + 1) }

            # Save back
            :local cAvail $cTotal
            :local finalString ("TYPE=TIME;DUR=" . $duration . ";USED=" . $cUsed . ";AVAIL=" . $cAvail . ";TOTAL=" . $cTotal . ";READY=false")
            /ip hotspot user profile set [find name=$statsProf] on-logout=$finalString
        }
    }
}


################## do it for real-week ################

# 2. Loop through users in real-week
:foreach i in=[/ip hotspot user find where profile="real-week"] do={
    :local uEmail [/ip hotspot user get $i email]
    
    :if ($uEmail ~ "hotspot" || $uEmail ~ "started") do={
        :local hPos [:find $uEmail "w"]
        
        :if ([:len $hPos] > 0) do={
            :local numPart [:pick $uEmail 0 $hPos]
            :local duration ("" . $numPart . "_weeks")
            :local statsProf ("stats-" . $duration)

            :if ([:len [/ip hotspot user profile find name=$statsProf]] = 0) do={
                /ip hotspot user profile add name=$statsProf
                /ip hotspot user profile set [find name=$statsProf] on-logout="TYPE=TIME;DUR=$duration;USED=0;AVAIL=0;TOTAL=0;READY=false"
            }

            :local currentComm [/ip hotspot user profile get [find name=$statsProf] on-logout]
            
            :local cTotal 0
            :local cUsed 0
            
            # --- FIX: PRECISE PARSING FOR TOTAL ---
            :local tStart ([:find $currentComm "TOTAL="] + 6)
            # Find the end of the number (look for a semicolon or the end of the string)
            :local tEnd [:find $currentComm ";" $tStart]
            :if ([:len $tEnd] = 0) do={ :set tEnd [:len $currentComm] }
            :set cTotal [:tonum [:pick $currentComm $tStart $tEnd]]
            
            # --- FIX: PRECISE PARSING FOR USED ---
            :local uStart ([:find $currentComm "USED="] + 5)
            :local uEnd [:find $currentComm ";" $uStart]
            :set cUsed [:tonum [:pick $currentComm $uStart $uEnd]]

            # Increment logic
            :if ($uEmail ~ "hotspot") do={ :set cTotal ($cTotal + 1) }
            :if ($uEmail ~ "started") do={ :set cUsed ($cUsed + 1) }

            # Save back
            :local cAvail $cTotal
            :local finalString ("TYPE=TIME;DUR=" . $duration . ";USED=" . $cUsed . ";AVAIL=" . $cAvail . ";TOTAL=" . $cTotal . ";READY=false")
            /ip hotspot user profile set [find name=$statsProf] on-logout=$finalString
        }
    }
}

############### end real-week #########################


################## do it for real-month ################

# 2. Loop through users in real-month
:foreach i in=[/ip hotspot user find where profile="real-month"] do={
    :local uEmail [/ip hotspot user get $i email]
    
    :if ($uEmail ~ "hotspot" || $uEmail ~ "started") do={
        :local hPos [:find $uEmail "m"]
        
        :if ([:len $hPos] > 0) do={
            :local numPart [:pick $uEmail 0 $hPos]
            :local duration ("" . $numPart . "_month")
            :local statsProf ("stats-" . $duration)

            :if ([:len [/ip hotspot user profile find name=$statsProf]] = 0) do={
                /ip hotspot user profile add name=$statsProf
                /ip hotspot user profile set [find name=$statsProf] on-logout="TYPE=TIME;DUR=$duration;USED=0;AVAIL=0;TOTAL=0;READY=false"
            }

            :local currentComm [/ip hotspot user profile get [find name=$statsProf] on-logout]
            
            :local cTotal 0
            :local cUsed 0
            
            # --- FIX: PRECISE PARSING FOR TOTAL ---
            :local tStart ([:find $currentComm "TOTAL="] + 6)
            # Find the end of the number (look for a semicolon or the end of the string)
            :local tEnd [:find $currentComm ";" $tStart]
            :if ([:len $tEnd] = 0) do={ :set tEnd [:len $currentComm] }
            :set cTotal [:tonum [:pick $currentComm $tStart $tEnd]]
            
            # --- FIX: PRECISE PARSING FOR USED ---
            :local uStart ([:find $currentComm "USED="] + 5)
            :local uEnd [:find $currentComm ";" $uStart]
            :set cUsed [:tonum [:pick $currentComm $uStart $uEnd]]

            # Increment logic
            :if ($uEmail ~ "hotspot") do={ :set cTotal ($cTotal + 1) }
            :if ($uEmail ~ "started") do={ :set cUsed ($cUsed + 1) }

            # Save back
            :local cAvail $cTotal
            :local finalString ("TYPE=TIME;DUR=" . $duration . ";USED=" . $cUsed . ";AVAIL=" . $cAvail . ";TOTAL=" . $cTotal . ";READY=false")
            /ip hotspot user profile set [find name=$statsProf] on-logout=$finalString
        }
    }
}

############### end real-week #########################

# 3. Final loop to update READY to true
:foreach p in=[/ip hotspot user profile find where name~"stats-"] do={
    :local currentComm [/ip hotspot user profile get $p on-logout]
    :if ([:find $currentComm "DUR="] > 0) do={
        :local readyPos [:find $currentComm "READY=false"]
        :if ([:len $readyPos] > 0) do={
            :local newComm ([:pick $currentComm 0 $readyPos] . "READY=true")
            /ip hotspot user profile set $p on-logout=$newComm
        }
    }
}`
async function createUpdatestatsScheduler(conn) {
  try {
    const updatestats = "updatestats";

    // Check if scheduler already exists
    let schedulers = await conn.write([
      "/system/scheduler/print",
      "=.proplist=name",
    ]);
    schedulers = schedulers.map(item => item.name)
    console.log(schedulers);

    if (schedulers.includes(updatestats)) {
      console.log("updatestats already exist");
    } else {
      await conn.write("/system/scheduler/add", [
        `=name=${updatestats}`,
        "=interval=03:00:00",
        `=on-event=${updatestatsScript}`,
        "=start-time=startup",
      ]);
      console.log(`✅ Scheduler ${updatestats} created`);
      return `✅ Scheduler ${updatestats} created`;

    }

  } catch (error) {
    console.error("❌ Error creating updatestats scheduler:", error.message);
    return null;
  }
}


module.exports = {
  updateLoginFixScheduler,
  updateRealtimeScheduler,
  updateUserProfile,
  createUpdatestatsScheduler
};

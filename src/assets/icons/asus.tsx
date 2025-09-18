import * as React from "react"
import Svg, { Defs, FeColorMatrix, Filter, Image } from "react-native-svg"
function Asus () {
  return (
  <Svg width={100} height={60} viewBox="0 0 100 60">
    <Defs>
            <Filter id="plomo">
              <FeColorMatrix
                type="matrix"
                values="0.5 0.5 0.5 0 0.2
                        0.5 0.5 0.5 0 0.2
                        0.5 0.5 0.5 0 0.2
                        0 0 0 1 0"
              />
            </Filter>
          </Defs>
    <Image
      width="100%"
      height="100%"
      href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARgAAACgBAMAAAAlTm4TAAAAGFBMVEUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABWNxwqAAAAB3RSTlMAv4FAF+poV/vNHgAAAzdJREFUeNrtmT1T20AQhs8fUVrLE6JWiMS0CoLQ2hCRFibMqCWQDG0kR+zfj62JZnFOd2uthtC8Twl760f7yvadZQAAAAAAAAAAAAAAAAAAAAAA4PW5T56zMFsuEydt/cLR58hsmZ4kThbGyYR2KLedvpMbE3Hhc9q/V2bDVURuSuMktyt/0kCZFZFOJrIquZVSZlIoZSZW5TQaKnNMSpncqlzRQJkxaWUiqzIaKnOulQmsygkNlJkWWpncqnwzVGZMWpnIqnwcKpNrZQK7shgq86iVsa+ipqEykVZGWKiSKZQyAb2ADCll8heQKbUyh2F/2kVzR7N5KDE3XUySo+zU9GUcJgtepsCXUh2G2w3RF7MnI2qoY6NC/MS7NcacUxnOk4dsuacMzf6dmGLMXbuHu0amJeQc+si8/TvmRZalipT49mYZxh6ULMOEm9VJD61jTqlDxhpULxlb63TPlGKW4e+mjkEtUo0MczNP90qJZXx7xvrDHjIH3gZSSusdmZx8xLLMe6GBnBLLBOSjTEWZWeRtsPSmVC9ZRt4Df5NlcqGBnBLLrKgLVhdlJoW3QSqkxDLyuWkmypgzfwM5JZYRzj2VJBMLl1MJKe3KmE/kYyXKmKDwBu1OaWbLmAtfs1CWMYFvNrEvJVvGTE9Cp08tyTQN7t0Nrp0pPRlLph1elmX3SWh/oIoyLZeb9YehNaTfYkq2DBc3TgoZljrZSIV8/buMOCVBhrnSyTDtm6xypVQZUYYXqWTsEZRCSpIMVzC/rH9LMmN+CUtxS6qdjB19pJiMIyVZJii8XzIj2veeKR0p3VoyPSiThodsy+fCuetsOWjXCSkpZPSUrpReXcZK6T/LPDlS0shUNJB1Z0ql0ci8o4FcO1LSyKQR+ahJIu5M6U4jU5qv5CMkRt5cPXJbjcxa2Jau+ty/04JT0sjE/p8ln0YkMOtMKe4nw+M8Ew4PXkpHShqZd8b7PKkyI6lBZ0prjUzV1K7cJzRJploKKVky4ow/un9kGEln9a6U6mV/mZtmjfORavmDr9bjwmQtp2aXi0SEl3Q+bM4a1SBxssgMAAAAAAAAAAAAAAAAAAAAAAC8Cn8A8rNPwlFjRtEAAAAASUVORK5CYII="
      filter="url(#plomo)"
    />
  </Svg>
  )
}
export default Asus

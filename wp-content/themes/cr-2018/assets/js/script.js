$('.toggle-nav').click(function() {
    $('body').toggleClass('nav-open');
    return false;
});
$('.toggle-search').click(function() {
    $('body').toggleClass('search-open');
    if ($('body').hasClass('search-open')) {
        $('.master-search').focus();
    }
    return false;
});
$('.scroll').click(function() {
    if ($(this).hasClass('to-top')) {
        $('html, body').animate({
            scrollTop: 0
        }, 1000);
    } else {
        var nextSectionTop = 0;
        $('section h2').each(function() {
            if ($(this).offset().top > scrollTop + 151) {
                $('html, body').animate({
                    scrollTop: $(this).offset().top - 150
                }, 500);
                return false;
            }
        });
    }
    return false;
});
$('nav .nav-container').mCustomScrollbar({
    theme: 'minimal-dark'
});
$('.posts-artists').on('click', '.artist', function() {
    $('.posts-artists .artist.show-links').removeClass('show-links');
    $(this).addClass('show-links');
});
// $('.posts-artists .artist .links').mCustomScrollbar({
//     theme: 'minimal'
// });
$('.link-playlists a').attr('href', homePage + '#playlists');
$('.link-playlists a').click(function() {
    if ($('body').hasClass('home')) {
        $('body').removeClass('nav-open');
        $('html,body').animate({
            scrollTop: $('.section-playlists').offset().top - 100
        }, 500);
        return false;
    }
});
if (window.location.hash == '#playlists') {
    setTimeout(function() {
        $('html,body').animate({
            scrollTop: $('.section-playlists').offset().top - 100
        }, 500);
    }, 1000);
}

/* ----- Newsletter ----- */
function setCookie(name, value, days) {
    var date = new Date(),
        expires;
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    expires = "; expires=" + date.toGMTString();
    document.cookie = encodeURIComponent(name) + "=" + encodeURIComponent(value) + expires + "; path=/";
}

function getCookie(name) {
    var name = encodeURIComponent(name) + "=",
        cookies = document.cookie.split(';');
    for (var i = 0; i < cookies.length; i++) {
        var cookie = cookies[i];
        while (cookie.charAt(0) === ' ') cookie = cookie.substring(1, cookie.length);
        if (cookie.indexOf(name) === 0) return decodeURIComponent(cookie.substring(name.length, cookie.length));
    }
    return 0;
}
if (getCookie('hideNewsletterSignup') == 0 || window.location.hash == '#newsletter') {
    $('body').addClass('signup-open');
}
$('nav .form-signup').submit(function() {
    $('#popup-newsletter .form-control-email').val($('nav .form-control-email').val());
    $('#popup-newsletter .form-control-name').focus();
    $('body').addClass('signup-open');
    return false;
});
$('.open-signup a').click(function() {
    $('body').addClass('signup-open');
    $('#popup-newsletter .form-control-name').focus();
    return false;
});
$('.close-signup').click(function() {
    $('body').removeClass('signup-open');
    setCookie('hideNewsletterSignup', 1, 30);
    return false;
});
$('#popup-newsletter form').submit(function(e) {
    $('#popup-newsletter .form-submit').val('Submitting...').attr('disabled', 'disabled');
    e.preventDefault();
    var data = $(this).serialize();
    $.ajax({
        url: $('#popup-newsletter form').attr('action'),
        type: 'post',
        data: data,
        success: function(data) {
            //response = $.parseJSON(response); 
            //if(data.state == 'thank-you') {
            $('#popup-newsletter').addClass('thankyou');
            //}
            $('#popup-newsletter .form-submit').val('Submit').removeAttr('disabled');
        }
    });
    return false;
});

/* ----- Slides ----- */
$('section .nav').click(function() {
    var section = $(this).parents('section'),
        increment = ($(this).hasClass('nav-previous') ? -1 : 1);

    changeSlide(section, increment);

    return false;
});

function changeSlide(section, increment) {
    if (increment >= 0) {
        $('.slides .slide', section).first().appendTo($('.slides', section));
        $('.slides .slide', section).last().removeClass('slide-left').addClass('slide-right slide-staged');
        setTimeout(function() {
            $('.slides .slide.slide-active', section).removeClass('slide-active').addClass('slide-left');
            $('.slides .slide.slide-staged', section).removeClass('slide-staged slide-right').addClass('slide-active');
        }, 10);
    } else {
        $('.slides .slide', section).last().prependTo($('.slides', section));
        $('.slides .slide', section).last().removeClass('slide-right').addClass('slide-staged slide-left');
        setTimeout(function() {
            $('.slides .slide.slide-active', section).removeClass('slide-active').addClass('slide-right');
            $('.slides .slide.slide-staged', section).removeClass('slide-staged slide-left').addClass('slide-active');
        }, 10);
    }

    setTimeout(function() {
        $('.playlist', section).each(function() {
            $('.info', this).css('padding-top', ($(this).height() - $('.info', this).height() - 60) / 2);
        });
    }, 10);

    var indicatorIndex = 0,
        indicatorCount = $('.indicator', section).length;
    if ($('.indicator.indicator-active', section).length > 0) {
        indicatorIndex = $('.indicator-active', section).index() + increment
        indicatorIndex = indicatorIndex % indicatorCount;
    }
    $('.indicator.indicator-active', section).removeClass('indicator-active');
    $('.indicator', section).eq(indicatorIndex).addClass('indicator-active');
}
$('.section-slides, .section-playlists').each(function() {
    var section = $(this),
        hammer = new Hammer(this);
    hammer.on('swiperight', function() {
        changeSlide(section, -1);
    });
    hammer.on('swipeleft', function() {
        changeSlide(section, 1);
    });
});
setTimeout(function() {
    $('section .nav-next').click();
}, 500);

/* ----- Posts ----- */
var searchTimer = setTimeout(function() {}, 100),
    searchTerm = '';
$('.search').focus();
$('.search').on('keyup change search', function() {
    if ($(this).val() != searchTerm) {
        searchTerm = $(this).val();
        clearTimeout(searchTimer);
        searchTimer = setTimeout(search, 500);
    }
    if ($(this).val() == '') {
        $(this).siblings('.clear').hide();
    } else {
        $(this).siblings('.clear').show();
    }
});
$('.search-container .clear').click(function() {
    $(this).siblings('.search').val('').focus().trigger('search');
    $(this).hide();
    return false;
});

function search() {
    $('#posts').html('<div class="loading"></div>');
    $.get(archivePage + '?s=' + encodeURIComponent(searchTerm) + '&sentence=true', function(response) {
        $('#posts').html($(response).find('#posts').html());
        $(window).resize();
        if ($(response).find('.next-page-link a').length > 0) {
            nextPageUrl = $(response).find('.next-page-link a').attr('href');
        }
    });
    nextPageUrl = '';
}

/* ----- Events ----- */
var monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    groupedEvents = {};
$.getJSON(aggregateEventsJsonUrl, function(events) {
    $.each(events, function(i, event) {
        var year = parseInt(event.date.substring(0, 4)),
            month = parseInt(event.date.substring(5, 7)),
            day = parseInt(event.date.substring(8, 10));
        if (!(year in groupedEvents)) {
            groupedEvents[year] = {};
        }
        if (!(month in groupedEvents[year])) {
            groupedEvents[year][month] = {};
        }
        if (!(day in groupedEvents[year][month])) {
            groupedEvents[year][month][day] = [];
        }
        groupedEvents[year][month][day].push(event);
    });

    appendEvents('body.home .section-events .events-container', groupedEvents, 3);
    appendEvents('body.page-template-custom-events .section-events .events-container', groupedEvents);

});

function appendEvents(container, events, count) {
    count = count || 999999999999999;
    var query = '';
    if ($('.search.search-events').length > 0) {
        query = $('.search.search-events').val().toLowerCase();
    }
    $(container).html('');
    $.each(events, function(year, months) {
        for (var month = 0; month < 12; month++) {
            if (month in months) {
                days = months[month];

                var eventsTable = $('<table></table>');
                $.each(days, function(day, events) {
                    var eventsRow = $('<tr><td class="day">' + day + '</td><td class="events"></td></tr>');
                    $.each(events, function(i, event) {
                        var match = false;
                        if (query == '') {
                            match = true;
                        } else {
                            if ((day + ' ' + monthNames[month - 1] + ', ' + year + ' ' + event.cr_artist + ' ' + event.venue.city + ', ' + event.venue.region + ' ' + event.venue.name).toLowerCase().indexOf(query) >= 0) {
                                match = true;
                            }
                        }
                        if (match) {
                            $('.events', eventsRow).append('<a href="' + event.url + '" target="_blank" class="event"><div class="artist-name">' + event.cr_artist + '</div><div class="city">' + event.venue.city + ', ' + event.venue.region + '</div><div class="venue">' + event.venue.name + '</div></a>');
                        }
                    });
                    if ($('.events .event', eventsRow).length > 0) {
                        $('.events', eventsRow).append('<div class="clearfix"></div>');
                        eventsTable.append(eventsRow);
                    }
                    if (--count <= 0) return false;
                });
                if ($('tr', eventsTable).length > 0) {
                    $(container).append('<h3>' + monthNames[month - 1] + '</h3>');
                    $(container).append(eventsTable);
                }
                if (count <= 0) return false;
            }
        }
        if (count <= 0) return false;
    });
}
$('.search.search-events').off('keyup change search').on('keyup change search', function(e) {
    if ($(this).val() != searchTerm) {
        searchTerm = $(this).val();
        $('body.page-template-custom-events .section-events .events-container').html('<div class="loading"></div>');
        appendEvents('body.page-template-custom-events .section-events .events-container', groupedEvents);
    }
    if ($(this).val() == '') {
        $(this).siblings('.clear').hide();
    } else {
        $(this).siblings('.clear').show();
    }
});

/* ----- Videos ----- */
$('body').append('<script src="https://www.youtube.com/iframe_api"></script>');
var videos = [];

function onYouTubeIframeAPIReady() {
    $('.youtube-embed').each(function(i, e) {
        videos.push(new YT.Player($(this).get(0), {
            events: {
                'onStateChange': function(event) {
                    if (event.data == YT.PlayerState.PLAYING) {
                        $(e).siblings('.overlay').fadeOut();
                        $.each(videos, function(i, e) {
                            if (e.getPlayerState() == YT.PlayerState.PLAYING) {
                                if (e.getVideoData()['video_id'] != event.target.getVideoData()['video_id']) {
                                    e.pauseVideo();
                                }
                            }
                        });
                    }
                }
            }
        }));
    });
}

/* ----- Tweets ----- */
$('body.home').append('<script src="http://columbiarecords.com/feeds/twitter/?username=columbiarecords&count=1&callback=latestTweet"></script>');

function latestTweet(tweets) {
    var tweet = tweets.data[0]
    tweetText = tweet.text,
        entities = [];
    $(tweet.entities.hashtags).each(function(i, e) {
        entities.push({
            url: 'https://twitter.com/hashtag/' + e.text,
            text: '#' + e.text,
            start: e.indices[0],
            end: e.indices[1]
        });
    });
    $(tweet.entities.urls).each(function(i, e) {
        entities.push({
            url: e.url,
            text: e.display_url,
            start: e.indices[0],
            end: e.indices[1]
        });
    });
    $(tweet.entities.user_mentions).each(function(i, e) {
        entities.push({
            url: 'https://twitter.com/' + e.screen_name,
            text: '@' + e.screen_name,
            start: e.indices[0],
            end: e.indices[1]
        });
    });
    entities = entities.sort(function(a, b) {
        return b.start - a.start;
    });
    $(entities).each(function(i, e) {
        tweetText = tweetText.substring(0, e.start) + '<a href="' + e.url + '" target="_blank">' + e.text + '</a>' + tweetText.substring(e.end);
    });
    $('.section-tweets .tweet').html(tweetText);
}

/* ----- Instagrams ----- */
$.ajax({
    type: 'GET',
    url: 'https://api.instagram.com/v1/users/self/media/recent/',
    data: {
        access_token: '4392573.b429eab.d3b838dad5d945b5a53fe45cbd67a0f0'
    },
    crossDomain: true,
    dataType: 'jsonp',
    success: function(response) {
        $('.section-instagram .instagrams').html('');
        for (var i = 0, n = response.data.length; i < 4 && i < n; i++) {
            var photo = response.data[i];
            $('.section-instagram .instagrams').append('<a href="' + photo.link + '" target="_blank" class="photo" aria-label="Instagram Post ' + (i + 1) + '" style="background-image: url(\'' + photo.images.standard_resolution.url + '\'); background-size: cover; background-position: center center;" />');
        }
    }
});

/* ----- Resize ----- */
var windowWidth = 0,
    windowHeight = 0,
    sectionHeight = 500,
    documentHeight = 0;
$(window).resize(function() {
    windowWidth = $(window).width();
    windowHeight = $(window).height();
    sectionHeight = Math.max(500, windowHeight - 62 - 85 - 85);
    documentHeight = $(document).height();

    $('section').css('min-height', sectionHeight);

    $('.section-slides .slide').each(function() {
        $('.text', this).css('margin-top', (sectionHeight - $('.text', this).height()) / 2);
    });
    $('.section-slides .slide .image').css({
        width: windowWidth * 0.65,
        height: sectionHeight
    });
    $('.section-playlists .slide').css({
        'width': sectionHeight - 70 + 'px',
        'margin-left': (sectionHeight - 70) / -2 + 'px'
    });
    $('.section-playlists .slide .playlist').css('width', sectionHeight - 70);
    $('.section-videos .videos').css('height', sectionHeight);

    $('.posts .post .thumbnail').each(function() {
        $(this).css('height', $(this).width());
    });
    $('#results .artists .artist .thumbnail').css('height', $('#results .artists .artist .thumbnail').width());
}).resize();

/* ----- Scroll ----- */
var scrollTop = 0,
    loading = false,
    nextPageUrl = '';
if ($('.next-page-link a').length > 0) {
    nextPageUrl = $('.next-page-link a').attr('href');
}
$(window).scroll(function() {
    scrollTop = $(window).scrollTop();
    documentHeight = $(document).height();

    $('.section-slides').each(function() {
        var sectionTop = $(this).offset().top,
            sectionHeight = $(this).height();
        if (sectionTop < scrollTop) {
            $('.slide .image', this).css('margin-top', (scrollTop - sectionTop) / 4);
        } else if (sectionTop + sectionHeight > scrollTop + windowHeight) {
            $('.slide .image', this).css('margin-top', (scrollTop + windowHeight - sectionTop - sectionHeight) / 4);
        } else {
            $('.slide .image', this).css('margin-top', 0);
        }
    });

    if (scrollTop > documentHeight - windowHeight - 300 && !$('.scroll').hasClass('to-top')) {
        $('.scroll').addClass('to-top');
    } else if (scrollTop < documentHeight - windowHeight - 300 && $('.scroll').hasClass('to-top')) {
        $('.scroll').removeClass('to-top');
    }

    if (nextPageUrl != '' && scrollTop > documentHeight - windowHeight - 500) {
        $('#posts').append('<div class="loading"></div>');
        $.get(nextPageUrl, function(response) {
            $('#posts .loading').remove();
            $('#posts').append($(response).find('#posts').html());
            $(window).resize();
            // $(".posts-artists .artist .links").mCustomScrollbar({
            //     theme: 'minimal'
            // });
            if ($(response).find('.next-page-link a').length > 0) {
                nextPageUrl = $(response).find('.next-page-link a').attr('href');
            }
        });
        nextPageUrl = '';
    }
});

/* ----- Master Search ----- */
var masterSearchTimer = setTimeout(function() {}, 100),
    masterSearchTerm = '';
$('.master-search').on('keyup change search', function() {
    if ($(this).val() != masterSearchTerm) {
        masterSearchTerm = $(this).val();
        clearTimeout(masterSearchTimer);
        masterSearchTimer = setTimeout(masterSearch, 500);
    }
});

function masterSearch() {
    $('#results').html('<div class="loading loading-white"></div>');
    $.get(templateDirectory + '/master-search.php?query=' + encodeURIComponent(masterSearchTerm), function(response) {
        $('#results').html($(response).find('#results').html());
        $(window).resize();
        $("#results .artists .artist .links").mCustomScrollbar({
            theme: 'minimal'
        });
    });
    nextPageUrl = '';
}